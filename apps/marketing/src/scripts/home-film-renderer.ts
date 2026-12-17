import type { Shot } from '#/data/home-film-edit';

/** Draws a photograph through a moving camera, using its depth map for parallax. */

const VERTEX = `#version 300 es
in vec2 corner;
out vec2 screen;
void main() {
  screen = vec2(corner.x, -corner.y) * 0.5;
  gl_Position = vec4(corner, 0.0, 1.0);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
in vec2 screen;
out vec4 colour;
uniform sampler2D photo;
uniform sampler2D depthMap;
uniform vec2 centre;   // photo point in the middle of the screen
uniform vec2 cover;    // share of the photo the screen shows at zoom 1
uniform vec2 travel;   // near-plane movement, in screens
uniform float zoom;
uniform float dolly;
uniform float focus;
uniform float aperture;
uniform float exposure;
uniform float aspect;
uniform float pixel;     // height of one pixel, in screens
uniform float lodScale;
uniform float seed;

const float PIVOT = 0.45; // depth that stays still while the camera moves

vec2 project(vec2 ray, float depth) {
  float near = depth - PIVOT;
  vec2 view = ray / zoom * (1.0 - dolly * near) - travel * near;
  return centre + view * cover;
}

float noise(vec2 p) {
  return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
}

vec3 look(vec2 ray) {
  // Walk from the viewer into the picture until a surface is hit, so near
  // objects cover what is behind them instead of dragging it along.
  const int STEPS = 18;
  float layer = 1.0;
  float previousGap = -1.0;
  float depth = 0.0;
  for (int i = 0; i <= STEPS; i++) {
    layer = 1.0 - float(i) / float(STEPS);
    float gap = textureLod(depthMap, project(ray, layer), 0.0).r - layer;
    if (gap >= 0.0) {
      float blend = i == 0 ? 0.0 : gap / (gap - previousGap);
      depth = layer + blend / float(STEPS);
      break;
    }
    previousGap = gap;
  }
  vec2 point = project(ray, depth);

  float radius = abs(depth - focus) * aperture;
  if (radius > 0.0006) {
    float lod = log2(max(1.0, radius * lodScale * 0.55));
    float turn = noise(gl_FragCoord.xy + ray) * 6.2832;
    vec3 light = vec3(0.0);
    for (int i = 0; i < 9; i++) {
      float spread = sqrt((float(i) + 0.5) / 9.0) * radius;
      float angle = float(i) * 2.39996 + turn;
      vec2 tap = vec2(cos(angle) / aspect, sin(angle)) * spread * cover;
      light += textureLod(photo, point + tap, lod).rgb;
    }
    return light / 9.0;
  }
  // Explicit detail level: the automatic one breaks where near meets far.
  return textureLod(photo, point, log2(max(1.0, lodScale * pixel / zoom))).rgb;
}

void main() {
  // Two rays per pixel keep outlines smooth where near covers far.
  vec2 offset = vec2(pixel / aspect, pixel) * vec2(0.28, 0.22);
  vec3 light = (look(screen + offset) + look(screen - offset)) * 0.5;

  // One grade for photographs by several people: calmer colour, deeper shadows.
  light *= exposure;
  float grey = dot(light, vec3(0.2126, 0.7152, 0.0722));
  light = mix(vec3(grey), light, 0.9);
  light = mix(light, light * light * (3.0 - 2.0 * light), 0.35);
  light += (noise(gl_FragCoord.xy + seed) - 0.5) * 0.035;
  colour = vec4(light, 1.0);
}`;

export interface Picture {
  photo: WebGLTexture;
  depth: WebGLTexture;
  aspect: number;
  height: number;
}

export interface View {
  framing: Shot['framing'];
  x: number;
  y: number;
  zoom: number;
  dolly: number;
  focus: number;
  aperture: number;
  exposure: number;
}

/** Place the subject at the requested screen position, stopping at the photo edges. */
export function filmCrop(
  photoAspect: number,
  screenAspect: number,
  zoom: number,
  { subject, position }: Shot['framing'],
) {
  const cover = [
    Math.min(1, screenAspect / photoAspect),
    Math.min(1, photoAspect / screenAspect),
  ];
  const centre = subject.map((point, axis) => {
    const span = cover[axis] / zoom;
    const start = point - position[axis] * span;
    return Math.max(0, Math.min(1 - span, start)) + span / 2;
  });
  return { cover, centre };
}

export function createFilmRenderer(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl2', {
    alpha: false,
    antialias: false,
    depth: false,
    powerPreference: 'low-power',
  });
  if (!gl) return;
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  // One triangle larger than the screen.
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW,
  );
  const corner = gl.getAttribLocation(program, 'corner');
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
  const uniforms = new Map<string, WebGLUniformLocation | null>();
  const at = (name: string) => {
    if (!uniforms.has(name))
      uniforms.set(name, gl.getUniformLocation(program, name));
    return uniforms.get(name)!;
  };
  gl.uniform1i(at('photo'), 0);
  gl.uniform1i(at('depthMap'), 1);

  function texture(source: ImageBitmap, mipmaps: boolean) {
    const result = gl!.createTexture();
    gl!.bindTexture(gl!.TEXTURE_2D, result);
    gl!.texImage2D(
      gl!.TEXTURE_2D,
      0,
      gl!.RGBA,
      gl!.RGBA,
      gl!.UNSIGNED_BYTE,
      source,
    );
    if (mipmaps) gl!.generateMipmap(gl!.TEXTURE_2D);
    gl!.texParameteri(
      gl!.TEXTURE_2D,
      gl!.TEXTURE_MIN_FILTER,
      mipmaps ? gl!.LINEAR_MIPMAP_LINEAR : gl!.LINEAR,
    );
    for (const axis of [gl!.TEXTURE_WRAP_S, gl!.TEXTURE_WRAP_T])
      gl!.texParameteri(gl!.TEXTURE_2D, axis, gl!.MIRRORED_REPEAT);
    return result;
  }

  return {
    upload(photo: ImageBitmap, depth: ImageBitmap): Picture {
      gl.activeTexture(gl.TEXTURE0);
      const picture = {
        photo: texture(photo, true),
        depth: texture(depth, false),
        aspect: photo.width / photo.height,
        height: photo.height,
      };
      photo.close();
      depth.close();
      return picture;
    },
    release(picture: Picture) {
      gl.deleteTexture(picture.photo);
      gl.deleteTexture(picture.depth);
    },
    draw(picture: Picture, view: View, quality: number) {
      const { clientWidth, clientHeight } = canvas;
      // Under the veil nobody sees retina detail; smooth movement matters more.
      const scale =
        quality *
        Math.min(
          devicePixelRatio,
          1.5,
          Math.sqrt(2_400_000 / (clientWidth * clientHeight)),
        );
      const width = Math.round(clientWidth * scale);
      const height = Math.round(clientHeight * scale);
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      const screen = width / height;
      const { cover, centre } = filmCrop(
        picture.aspect,
        screen,
        view.zoom,
        view.framing,
      );
      gl.viewport(0, 0, width, height);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, picture.photo);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, picture.depth);
      gl.uniform2f(at('centre'), centre[0], centre[1]);
      gl.uniform2f(at('cover'), cover[0], cover[1]);
      gl.uniform2f(at('travel'), view.x, view.y);
      gl.uniform1f(at('zoom'), view.zoom);
      gl.uniform1f(at('dolly'), view.dolly);
      gl.uniform1f(at('focus'), view.focus);
      gl.uniform1f(at('aperture'), view.aperture / 100);
      gl.uniform1f(at('exposure'), view.exposure);
      gl.uniform1f(at('aspect'), screen);
      gl.uniform1f(at('pixel'), 1 / height);
      gl.uniform1f(at('lodScale'), picture.height * cover[1]);
      gl.uniform1f(at('seed'), Math.random() * 100);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}
