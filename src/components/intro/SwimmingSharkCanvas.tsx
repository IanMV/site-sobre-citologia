import { useEffect, useRef } from 'react';

interface SwimmingSharkCanvasProps {
  swimming: boolean;
}

const VERTEX_SHADER = `
  attribute vec2 aPosition;
  varying vec2 vUv;
  void main() {
    vUv = aPosition * 0.5 + 0.5;
    vUv.y = 1.0 - vUv.y;
    gl_Position = vec4(aPosition, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uTexture;
  uniform float uTime;
  uniform float uFlowOffset;
  uniform vec2 uResolution;
  uniform vec2 uImageSize;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  void main() {
    // Aspect-preserving "contain" mapping so the shark never distorts
    float canvasAspect = uResolution.x / uResolution.y;
    float imgAspect = uImageSize.x / uImageSize.y;
    vec2 uv = vUv;
    if (canvasAspect > imgAspect) {
      float scale = canvasAspect / imgAspect;
      uv.x = (uv.x - 0.5) * scale + 0.5;
    } else {
      float scale = imgAspect / canvasAspect;
      uv.y = (uv.y - 0.5) * scale + 0.5;
    }

    // Biological traveling S-wave from cephalofoil head (y~0.14) down to caudal tail (y~0.92)
    float spine = clamp((uv.y - 0.14) / 0.78, 0.0, 1.0);
    float tailAmp = mix(0.009, 0.068, pow(spine, 1.65));
    float bodyWave = sin(spine * 5.6 - uTime * 4.4) * tailAmp;
    float headYaw = sin(uTime * 4.4 + 0.6) * 0.008 * (1.0 - spine);

    vec2 swimUv = uv;
    swimUv.x += bodyWave + headYaw;
    swimUv.y += cos(spine * 5.6 - uTime * 4.4) * 0.005 * spine;

    vec3 col = vec3(0.008, 0.012, 0.024);

    if (swimUv.x >= 0.0 && swimUv.x <= 1.0 && swimUv.y >= 0.0 && swimUv.y <= 1.0) {
      vec3 texCol = texture2D(uTexture, swimUv).rgb;
      // Subtle underwater caustic shimmer along the lit dorsal ridge
      float caustic = 0.96 + 0.06 * sin(uv.y * 18.0 - uFlowOffset * 3.5 + uv.x * 8.0);
      // Edge feathering so the image blends seamlessly into pitch-black abyss
      float edgeX = smoothstep(0.0, 0.08, swimUv.x) * smoothstep(1.0, 0.92, swimUv.x);
      float edgeY = smoothstep(0.0, 0.06, swimUv.y) * smoothstep(1.0, 0.94, swimUv.y);
      col = mix(col, texCol * caustic, edgeX * edgeY);
    }

    // Drifting abyssal underwater plankton/marine-snow particles moving downward as the shark swims forward
    vec2 pGrid = vUv * vec2(26.0, 18.0);
    pGrid.y -= uFlowOffset * 2.2;
    vec2 cellId = floor(pGrid);
    vec2 cellUv = fract(pGrid) - 0.5;
    float rnd = hash(cellId);
    if (rnd > 0.86) {
      vec2 offset = vec2(hash(cellId + 1.3) - 0.5, hash(cellId + 7.1) - 0.5) * 0.6;
      float d = length(cellUv - offset);
      float speck = smoothstep(0.06, 0.005, d) * (0.25 + 0.45 * fract(rnd * 13.7));
      col += vec3(0.65, 0.82, 1.0) * speck;
    }

    gl_FragColor = vec4(col, 1.0);
  }
`;

export function SwimmingSharkCanvas({ swimming }: SwimmingSharkCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const swimmingRef = useRef(swimming);
  swimmingRef.current = swimming;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext('webgl', { alpha: false, antialias: true });
    if (!gl) return;

    const compile = (type: number, source: string) => {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      return shader;
    };

    const vs = compile(gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compile(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    const program = gl.createProgram()!;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW,
    );

    const aPos = gl.getAttribLocation(program, 'aPosition');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const uTimeLoc = gl.getUniformLocation(program, 'uTime');
    const uFlowLoc = gl.getUniformLocation(program, 'uFlowOffset');
    const uResLoc = gl.getUniformLocation(program, 'uResolution');
    const uImgSizeLoc = gl.getUniformLocation(program, 'uImageSize');

    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    let imgW = 1024;
    let imgH = 1024;
    let loaded = false;

    const img = new Image();
    img.src = '/intro/shark.webp';
    img.onload = () => {
      imgW = img.naturalWidth || 1024;
      imgH = img.naturalHeight || 1024;
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      loaded = true;
    };

    const resize = () => {
      const isSmall = window.innerWidth < 768;
      const dpr = Math.min(window.devicePixelRatio || 1, isSmall ? 1.5 : 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();
    window.addEventListener('resize', resize);

    let animId = 0;
    let lastTs = performance.now();
    let swimClock = 0;
    let flowClock = 0;
    let speedFactor = 1;

    const render = (now: number) => {
      const dt = Math.min((now - lastTs) / 1000, 0.05);
      lastTs = now;

      // Smoothly brake to a complete freeze-frame when lock-on engages
      const targetSpeed = swimmingRef.current ? 1 : 0;
      speedFactor += (targetSpeed - speedFactor) * Math.min(1, dt * 8.5);
      if (!swimmingRef.current && speedFactor < 0.01) {
        speedFactor = 0;
      }

      swimClock += dt * speedFactor;
      flowClock += dt * speedFactor;

      if (loaded) {
        gl.uniform1f(uTimeLoc, swimClock);
        gl.uniform1f(uFlowLoc, flowClock);
        gl.uniform2f(uResLoc, canvas.width, canvas.height);
        gl.uniform2f(uImgSizeLoc, imgW, imgH);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      gl.deleteTexture(texture);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    };
  }, []);

  return <canvas ref={canvasRef} className="h-full w-full block" />;
}
