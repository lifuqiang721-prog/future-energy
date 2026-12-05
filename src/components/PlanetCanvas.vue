<template>
  <!-- WebGL 能量星球：一个 canvas，星球全部由下面的 fragment shader 画出来 -->
  <canvas ref="canvasRef" class="planet-canvas" aria-hidden="true"></canvas>
</template>

<script setup>
import { ref, watch, onMounted, onUnmounted } from 'vue'

// props：父组件传场景编号和是否暂停
// scene：0 能量核心 / 1 分子网络 / 2 能量流动 / 3 可持续未来
// paused：true 就停住动画
const props = defineProps({
  scene: { type: Number, default: 0 },
  paused: { type: Boolean, default: false },
})

const canvasRef = ref(null)

// ===== shader：原样复用原单页 index.html 里的顶点/片元着色器，没有简化重写 =====
const vertexShader = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`
const fragmentShader = `precision highp float;uniform vec2 res;uniform vec2 mouse;uniform float t;uniform float mode;uniform float phase;
float h(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}float noise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}float fb(vec3 p){float v=0.,a=.53;for(int i=0;i<5;i++){v+=a*noise(p);p=p*2.04+vec3(1.3,4.1,2.7);a*=.48;}return v;}
vec2 cells(vec3 p){vec3 i=floor(p),f=fract(p);float a=10.,b=10.;for(int x=-1;x<=1;x++){for(int y=-1;y<=1;y++){for(int z=-1;z<=1;z++){vec3 g=vec3(float(x),float(y),float(z));vec3 v=i+g;vec3 off=vec3(h(v),h(v+17.3),h(v+39.1));float d=length(g+off-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}}}return vec2(a,b-a);}
void main(){vec2 uv=(gl_FragCoord.xy-.5*res)/res.y;float cycle=.5-.5*cos(phase*6.2831853);float zoom=mix(.35,1.68,cycle);if(mode>0.5&&mode<1.5)zoom=mix(.58,1.1,cycle);if(mode>1.5&&mode<2.5)zoom=mix(.68,1.95,cycle);if(mode>2.5)zoom=mix(.34,.78,cycle);vec2 center=vec2(.08*cycle,-.11-.77*cycle)+mouse*.025;vec2 q=(uv-center)/zoom;float r=length(q);vec3 col=vec3(.004,.008,.038)+vec3(.006,.018,.08)*exp(-dot(uv,uv)*1.4);float star=step(.9987,h(vec3(floor(gl_FragCoord.xy/2.),1.)));col+=star*vec3(.15,.25,.48)*(.4+.6*sin(t*.6+gl_FragCoord.x));float rim=exp(-abs(r-1.)*48.);col+=rim*vec3(.025,.10,.55)*.8;
if(r<1.){vec3 n=vec3(q,sqrt(max(0.,1.-r*r)));float rot=t*.13;mat2 m=mat2(cos(rot),-sin(rot),sin(rot),cos(rot));vec3 p=n;p.xz=m*p.xz;p.y+=t*.025;float cloud=fb(p*4.1);float fine=fb(p*14.+cloud*3.);float band=pow(.5+.5*sin(p.y*26.+p.x*7.+cloud*11.+t*.45),6.);float river=pow(max(0.,1.-abs(fine-.49)*6.),5.);float light=max(0.,dot(n,normalize(vec3(.32,.83,.45))));float edge=pow(1.-n.z,3.);vec2 c=cells(p*6.5+cloud*.55);float network=exp(-c.y*100.)*smoothstep(.36,.72,cloud);float node=exp(-c.x*c.x*75.);float intensity=(mode>.5&&mode<1.5)?1.65:.66;vec3 base=mix(vec3(.007,.015,.078),vec3(.025,.095,.47),cloud*1.45);col=base*(.22+light*.95)+vec3(.035,.13,.61)*band*(.23+.77*light)+vec3(.035,.22,.89)*river*.55;col+=vec3(.21,.52,1.)*(network*.20+node*.8)*intensity*(.25+.75*light);col+=vec3(.22,.45,1.)*edge*(.2+.9*light);col+=vec3(.68,.86,1.)*pow(edge*light,5.)*1.5;float flash=pow(max(0.,sin(t*1.3+cloud*24.)),16.);col+=vec3(.5,.7,1.)*network*flash*.58;}
float horizon=exp(-pow((r-1.)*60.,2.))*pow(max(0.,dot(normalize(q+vec2(.0001)),normalize(vec2(.4,.8)))),5.);col+=vec3(.55,.75,1.)*horizon*1.4;col*=1.-.15*dot(uv,uv);gl_FragColor=vec4(pow(max(col,0.),vec3(.85)),1.);}`

// 动画状态：let/const + 箭头函数（ES9 用法，见注释标记）
let gl = null
let program = null
let loc = {}
let ready = false
let rafId = 0
let clock = 0
let last = performance.now()
let manual = 0 // 上次手动切场景的时间点，用来算场景过渡动画
let mouse = [0, 0]
let smoothMouse = [0, 0]
let display = 0 // 当前显示的场景编号（带平滑过渡的小数）
let frame = 0

// 初始化 WebGL：编 shader、链 program、传顶点数据，失败就回落到 CSS 静态背景
const init = () => {
  try {
    const canvas = canvasRef.value
    gl = canvas.getContext('webgl', { alpha: false, antialias: false })
    if (!gl) throw new Error('WebGL unavailable')
    const compileShader = (type, src) => {
      const shader = gl.createShader(type)
      gl.shaderSource(shader, src)
      gl.compileShader(shader)
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        throw new Error(gl.getShaderInfoLog(shader))
      }
      return shader
    }
    program = gl.createProgram()
    gl.attachShader(program, compileShader(gl.VERTEX_SHADER, vertexShader))
    gl.attachShader(program, compileShader(gl.FRAGMENT_SHADER, fragmentShader))
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(program))
    }
    gl.useProgram(program)
    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW)
    const p = gl.getAttribLocation(program, 'p')
    gl.enableVertexAttribArray(p)
    gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0)
    // 记下 uniform 变量的位置，后面每帧往里面传时间、鼠标、场景
    for (const key of ['res', 'mouse', 't', 'mode', 'phase']) {
      loc[key] = gl.getUniformLocation(program, key)
    }
    return true
  } catch (e) {
    // 浏览器不支持 WebGL 时只留这一句 warn，降级用 CSS 渐变背景
    console.warn('Using static fallback:', e.message)
    if (canvasRef.value) canvasRef.value.style.display = 'none'
    return false
  }
}

// 画布尺寸跟着屏幕走，限制像素比，手机上不卡
const resize = () => {
  if (!ready || !canvasRef.value) return
  const canvas = canvasRef.value
  const d = Math.min(1, 900 / canvas.clientHeight, 1500 / canvas.clientWidth)
  canvas.width = Math.max(1, Math.round(canvas.clientWidth * d))
  canvas.height = Math.max(1, Math.round(canvas.clientHeight * d))
  gl.viewport(0, 0, canvas.width, canvas.height)
}

// 原生 DOM 事件：鼠标移动让星球跟着轻轻转
const onPointerMove = (e) => {
  mouse = [(e.clientX / window.innerWidth - 0.5) * 2, (e.clientY / window.innerHeight - 0.5) * 2]
}
const onPointerLeave = () => { mouse = [0, 0] }

// 动画主循环：requestAnimationFrame 每帧调自己
const loop = (now) => {
  const dt = Math.min(0.05, (now - last) / 1000)
  last = now
  if (!props.paused && !document.hidden) clock += dt
  // 场景编号平滑过渡，shader 里的 mode 是小数，切换时有渐变
  display += (props.scene - display) * Math.min(1, dt * 3)
  smoothMouse = smoothMouse.map((v, i) => v + (mouse[i] - v) * 0.05)
  // 隔一帧画一次，省一半性能
  if (ready && !document.hidden && frame++ % 2 === 0) {
    gl.uniform2f(loc.res, canvasRef.value.width, canvasRef.value.height)
    gl.uniform2f(loc.mouse, smoothMouse[0], -smoothMouse[1])
    gl.uniform1f(loc.t, clock)
    gl.uniform1f(loc.mode, display)
    gl.uniform1f(loc.phase, ((clock - manual) / 8.5 + 0.12) % 1)
    gl.drawArrays(gl.TRIANGLES, 0, 6)
  }
  rafId = requestAnimationFrame(loop)
}

// watch：父组件切场景时，记下切换时间，shader 从这里开始做 8.5 秒一轮的过渡动画
watch(
  () => props.scene,
  () => { manual = clock },
)

onMounted(() => {
  ready = init()
  resize()
  window.addEventListener('resize', resize)
  window.addEventListener('pointermove', onPointerMove)
  window.addEventListener('pointerleave', onPointerLeave)
  rafId = requestAnimationFrame(loop)
})

// onUnmounted：组件销毁时取消动画帧、摘掉事件监听，不然切页面后还在后台跑
onUnmounted(() => {
  cancelAnimationFrame(rafId)
  window.removeEventListener('resize', resize)
  window.removeEventListener('pointermove', onPointerMove)
  window.removeEventListener('pointerleave', onPointerLeave)
})
</script>

<style scoped>
.planet-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
</style>
