import * as T from "three";

// Keep the disc at optical infinity as the orbit camera moves.
export function makeSky() {
  const uniforms = {
    toSun: { value: new T.Vector3() },
    horizon: { value: new T.Color() },
    zenith: { value: new T.Color() },
    brightness: { value: 0 },
  };
  const dome = new T.Mesh(
    new T.SphereGeometry(1100, 32, 20),
    new T.ShaderMaterial({
      uniforms,
      side: T.BackSide,
      depthWrite: false,
      vertexShader: `
  varying vec3 ray;
  void main(){
    ray=position;
    gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*ray,1.0);
  }`,
      fragmentShader: `
  varying vec3 ray;
  uniform vec3 toSun,horizon,zenith;
  uniform float brightness;
  void main(){
    vec3 dir=normalize(ray);
    float h=max(0.,dir.y);
    vec3 color=mix(horizon,zenith,1.-exp(-4.5*h));
    float d=distance(dir,toSun);
    float glare=.28*exp(-5.*d)+.74*exp(-33.*d);
    float disc=1.-smoothstep(.0041,.0052,d);
    color+=brightness*vec3(1.,.79,.44)*(glare+disc*3.);
    gl_FragColor=vec4(color,1.);
    #include <colorspace_fragment>
  }`,
    }),
  );
  dome.frustumCulled = false;
  dome.renderOrder = -1;
  function update(sun, horizon, glow, day, altitude) {
    uniforms.toSun.value.copy(sun).normalize();
    uniforms.horizon.value.copy(horizon);
    uniforms.zenith.value
      .set(0x05132c)
      .lerp(new T.Color(0x536e9a), glow)
      .lerp(new T.Color(0x407cb6), day);
    uniforms.brightness.value = T.MathUtils.smoothstep(altitude, -6, 0);
  }
  return { dome, update };
}
