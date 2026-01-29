import { useRef, useEffect } from 'react'

const VERTEX_SHADER = `
attribute vec4 a_position;
void main() {
  gl_Position = a_position;
}
`

export const WARP_FBM_SHADER = `
precision highp float;
uniform float iTime;
uniform vec2 iResolution;

float colormap_red(float x) {
    if (x < 0.0) return 54.0 / 255.0;
    else if (x < 20049.0 / 82979.0) return (829.79 * x + 54.51) / 255.0;
    else return 1.0;
}

float colormap_green(float x) {
    if (x < 20049.0 / 82979.0) return 0.0;
    else if (x < 327013.0 / 810990.0) return (8546482679670.0 / 10875673217.0 * x - 2064961390770.0 / 10875673217.0) / 255.0;
    else if (x <= 1.0) return (103806720.0 / 483977.0 * x + 19607415.0 / 483977.0) / 255.0;
    else return 1.0;
}

float colormap_blue(float x) {
    if (x < 0.0) return 54.0 / 255.0;
    else if (x < 7249.0 / 82979.0) return (829.79 * x + 54.51) / 255.0;
    else if (x < 20049.0 / 82979.0) return 127.0 / 255.0;
    else if (x < 327013.0 / 810990.0) return (792.02249341361393720147485376583 * x - 64.364790735602331034989206222672) / 255.0;
    else return 1.0;
}

vec4 colormap(float x) {
    return vec4(colormap_red(x), colormap_green(x), colormap_blue(x), 1.0);
}

float rand(vec2 n) { 
    return fract(sin(dot(n, vec2(12.9898, 4.1414))) * 43758.5453);
}

float noise(vec2 p){
    vec2 ip = floor(p);
    vec2 u = fract(p);
    u = u*u*(3.0-2.0*u);
    float res = mix(
        mix(rand(ip),rand(ip+vec2(1.0,0.0)),u.x),
        mix(rand(ip+vec2(0.0,1.0)),rand(ip+vec2(1.0,1.0)),u.x),u.y);
    return res*res;
}

mat2 mtx = mat2( 0.80,  0.60, -0.60,  0.80 );

float fbm( vec2 p ) {
    float f = 0.0;
    f += 0.500000*noise( p + iTime ); p = mtx*p*2.02;
    f += 0.031250*noise( p ); p = mtx*p*2.01;
    f += 0.250000*noise( p ); p = mtx*p*2.03;
    f += 0.125000*noise( p ); p = mtx*p*2.01;
    f += 0.062500*noise( p ); p = mtx*p*2.04;
    f += 0.015625*noise( p + sin(iTime) );
    return f/0.96875;
}

float pattern( in vec2 p ) {
    return fbm( p + fbm( p + fbm( p ) ) );
}

void main() {
    vec2 uv = gl_FragCoord.xy/iResolution.x;
    float shade = pattern(uv);
    gl_FragColor = vec4(colormap(shade).rgb, 1.0);
}
`

export const FIREBALL_SHADER = `
precision highp float;
uniform float iTime;
uniform vec2 iResolution;

float snoise(vec3 uv, float res) {
    vec3 s = vec3(1e0, 1e2, 1e3);
    uv *= res;
    vec3 uv0 = floor(mod(uv, res))*s;
    vec3 uv1 = floor(mod(uv+vec3(1.), res))*s;
    vec3 f = fract(uv); 
    f = f*f*(3.0-2.0*f);
    vec4 v = vec4(uv0.x+uv0.y+uv0.z, uv1.x+uv0.y+uv0.z,
                  uv0.x+uv1.y+uv0.z, uv1.x+uv1.y+uv0.z);
    vec4 r = fract(sin(v*1e-1)*1e3);
    float r0 = mix(mix(r.x, r.y, f.x), mix(r.z, r.w, f.x), f.y);
    r = fract(sin((v + uv1.z - uv0.z)*1e-1)*1e3);
    float r1 = mix(mix(r.x, r.y, f.x), mix(r.z, r.w, f.x), f.y);
    return mix(r0, r1, f.z)*2.-1.;
}

void main() {
    vec2 p = -.5 + gl_FragCoord.xy / iResolution.xy;
    p.x *= iResolution.x/iResolution.y;
    
    float color = 3.0 - (3.*length(2.*p));
    
    vec3 coord = vec3(atan(p.x,p.y)/6.2832+.5, length(p)*.4, .5);
    
    for(int i = 1; i <= 7; i++) {
        float power = pow(2.0, float(i));
        color += (1.5 / power) * snoise(coord + vec3(0.,-iTime*.05, iTime*.01), power*16.);
    }
    gl_FragColor = vec4(color, pow(max(color,0.),2.)*0.4, pow(max(color,0.),3.)*0.15, 1.0);
}
`

export const SHADER_PRESETS = [
    { id: 'none', name: '없음', shader: null },
    { id: 'warpFbm', name: 'Warp fBM', shader: WARP_FBM_SHADER },
    { id: 'fireball', name: 'Fire Ball', shader: FIREBALL_SHADER }
]

export function useShaderRenderer(canvasRef, fragmentShader) {
    const rafRef = useRef(null)
    const startTime = useRef(performance.now())

    useEffect(() => {
        const canvas = canvasRef.current
        if (!canvas || !fragmentShader) return

        const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: false })
        if (!gl) {
            console.error('WebGL not supported')
            return
        }

        // Compile shaders
        const vs = gl.createShader(gl.VERTEX_SHADER)
        gl.shaderSource(vs, VERTEX_SHADER)
        gl.compileShader(vs)
        if (!gl.getShaderParameter(vs, gl.COMPILE_STATUS)) {
            console.error('VS error:', gl.getShaderInfoLog(vs))
            return
        }

        const fs = gl.createShader(gl.FRAGMENT_SHADER)
        gl.shaderSource(fs, fragmentShader)
        gl.compileShader(fs)
        if (!gl.getShaderParameter(fs, gl.COMPILE_STATUS)) {
            console.error('FS error:', gl.getShaderInfoLog(fs))
            return
        }

        const program = gl.createProgram()
        gl.attachShader(program, vs)
        gl.attachShader(program, fs)
        gl.linkProgram(program)
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
            console.error('Link error:', gl.getProgramInfoLog(program))
            return
        }

        // Setup geometry
        const buffer = gl.createBuffer()
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)

        const posLoc = gl.getAttribLocation(program, 'a_position')
        const timeLoc = gl.getUniformLocation(program, 'iTime')
        const resLoc = gl.getUniformLocation(program, 'iResolution')

        startTime.current = performance.now()

        const render = () => {
            const time = (performance.now() - startTime.current) / 1000

            gl.viewport(0, 0, canvas.width, canvas.height)
            gl.clearColor(0, 0, 0, 0)
            gl.clear(gl.COLOR_BUFFER_BIT)

            gl.useProgram(program)
            gl.enableVertexAttribArray(posLoc)
            gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
            gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0)

            gl.uniform1f(timeLoc, time)
            gl.uniform2f(resLoc, canvas.width, canvas.height)

            gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)

            rafRef.current = requestAnimationFrame(render)
        }

        render()

        return () => {
            if (rafRef.current) {
                cancelAnimationFrame(rafRef.current)
                rafRef.current = null
            }
            gl.deleteProgram(program)
            gl.deleteShader(vs)
            gl.deleteShader(fs)
            gl.deleteBuffer(buffer)
        }
    }, [fragmentShader])
}

export default function ShaderCanvas({ width, height, shader, style }) {
    const canvasRef = useRef(null)
    useShaderRenderer(canvasRef, shader)

    if (!shader) return null

    return (
        <canvas
            ref={canvasRef}
            width={width}
            height={height}
            style={style}
        />
    )
}
