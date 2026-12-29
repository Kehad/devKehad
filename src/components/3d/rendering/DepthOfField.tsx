import { useEffect, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as T from "three";

// Reuse the scene's depth attachment. Only distant pixels need extra samples.
function makeLens() {
  const target = new T.WebGLRenderTarget(1, 1, {
    depthTexture: new T.DepthTexture(1, 1),
    colorSpace: T.SRGBColorSpace,
  });
  const size = new T.Vector2();
  const screen = new T.Scene();
  const ortho = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const material = new T.ShaderMaterial({
    depthTest: false, depthWrite: false,
    uniforms: {
      image: { value: target.texture }, depthMap: { value: target.depthTexture },
      resolution: { value: size }, focus: { value: 9 }, clip: { value: new T.Vector2() },
    },
    vertexShader: `
      varying vec2 coord;
      void main() { coord = uv; gl_Position = vec4(position.xy, 0., 1.); }
    `,
    fragmentShader: `
      varying vec2 coord;
      uniform sampler2D image, depthMap;
      uniform float focus;
      uniform vec2 resolution, clip;
      void main() {
        float z = texture2D(depthMap, coord).x;
        float distanceZ = clip.x * clip.y / (clip.y - z * (clip.y - clip.x));
        float blur = smoothstep(1.5, 10., distanceZ - focus);
        vec3 color = texture2D(image, coord).rgb;
        if (blur > .02) {
          vec2 radius = blur * min(3.2, resolution.y * .0026) / resolution;
          vec3 sum = color * 2.;
          for (int i=0; i<8; i++) {
            float a = float(i) * 2.39996;
            vec2 delta = vec2(cos(a), sin(a)) * sqrt((float(i) + .5) / 8.);
            sum += texture2D(image, coord + delta * radius).rgb;
          }
          color = sum * .1;
        }
        gl_FragColor = vec4(color, 1.);
        #include <colorspace_fragment>
      }
    `,
  });
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), material);
  screen.add(quad);
  return { screen, ortho, material, target, size, dispose() {
    target.dispose();
    quad.geometry.dispose();
    material.dispose();
  }};
}

export function DepthOfField({ player }: { player: { current: number[] } }) {
  const [lens] = useState(makeLens);
  useEffect(() => () => lens.dispose(), [lens]);
  useFrame(({ gl, scene, camera }) => {
    const { screen, ortho, material, target, size } = lens;
    gl.getDrawingBufferSize(size);
    target.setSize(size.x, size.y);
    const [x, z] = player.current;
    const eye = camera.position;
    material.uniforms.focus.value = Math.hypot(eye.x - x, eye.y - 1.2, eye.z - z);
    material.uniforms.clip.value.set(camera.near, camera.far);
    gl.setRenderTarget(target);
    gl.render(scene, camera);
    gl.setRenderTarget(null);
    gl.render(screen, ortho);
  }, 1);
  return null;
}
