var e=e=>new Promise((t,n)=>{let r=new Image;r.onload=()=>t(r),r.onerror=n,r.src=e});async function t(t,n,r){let[i]=await Promise.all([e(`data:image/webp;base64,UklGRjoDAABXRUJQVlA4IC4DAAAQKgCdASoAAcAAPmEqkEWkJy2XWuzM2AYEtLde4ADr3XYr34sv97t/5gOoBqSRh87cvkRYA8xYZTMnzty+RFMSXXPBR9lDRPnbl6OTY3rBv9p/gKGUvywz1KZk5YvpcK6fkCN2mETz7r33iXguk8RSKaqFw6NpuUcCksrWvzm5kkZY3KRQ2eJs+wKlrL+7eP39hk2gxnnibnop0jmVzTCtGacYDg7lV32t3Y9nMBwFAsh/alzgDHAREiahvvpoSloBPwQhBn6lugahwdCemqn0Ozr7N9Gk25liaE2tg81+6Ht3wFPQbCIVs9pqM9MAhrxm24IjUmuvIp9ymMXH/1leq1ixXs+swRc0OUGsrCEZwM6PJCRMJFnAqBUsKehYHgV/tn93KCR5TRYZY7E6vfYdMWYd57MxTS0gX+timy2Ls+3ay4Dr8ujLGr2CeUMHnswe8htg7mASIAAA/s1wAAAFaB5aEenncb6kgBJl55TU8/9X0tmtsAkTKOs1gx9IjJn/WQWuwnp1wVWGtG4i9LfTDtAiDu1uBfiihagr4UCphao9SIw6vVHLCSaSgT18hyziNS12E7pHCbCdy4nr0g+KcubbA+DTbIsWAUFbsKixW1JHAhfn+yHo23S0JUoj1hrqYKlQ1Y18fao1Szj2vWigUYOFxFezDhl3AwIuyZQOGqynWMm7oK+ZcAHqV9h6vx7nMRmqranPq4Z7UTLkWhCs6jyiqudkQCUEdlEljvKkGOVuQLuah2i9Cl+O49dB+seplThii2WfNzlJhngffQwNIvhurXSGV9F0wUJr1xgz+/br2d4bxpzsqg2estfele9+2hmVyjKrMtogzHmUWCXu7YAAeOBFBTEjVJv5vFmfXUwCdAIiShJQFZWallykiqByTRQfbOUk1FI9+m43eFLyt8nkT92/Vn01SFLmj2WdF/CjfIJmEJuheblkI/mGanGfkmJZJ0U6w4WAhnvVd48lHZgElkJiETgBcPRH8dSotb2T6U19ZvNdNwbA6ocNlgmrslvfjgWO0+KtL93phxCfx6kkrkuRxj23JvaynOjcTo71MeyxApfkAE5aAAAA`),r.decode().catch(()=>void 0)]),a=document.createElement(`canvas`);a.className=`depth-canvas`,a.setAttribute(`aria-hidden`,`true`);let o=a.getContext(`webgl`,{alpha:!1,antialias:!1,depth:!1,powerPreference:`low-power`,failIfMajorPerformanceCaveat:!0});if(!o||!r.naturalWidth)return;let s=o.createProgram();for(let[e,t]of[[o.VERTEX_SHADER,`
attribute vec2 corner;
uniform vec2 crop;
uniform vec2 origin;
varying vec2 at;
void main() {
  vec2 unit = vec2(corner.x + 1.0, 1.0 - corner.y) * 0.5;
  at = origin + unit * crop;
  gl_Position = vec4(corner, 0.0, 1.0);
}`],[o.FRAGMENT_SHADER,`
precision mediump float;
uniform sampler2D photo;
uniform sampler2D nearness;
uniform vec2 slide;
uniform float walk;
uniform float opened;
varying vec2 at;
const vec2 door = vec2(0.44, 0.46);
void main() {
  // A little closer than the plain photograph, so its own edges never come into view.
  vec2 base = door + (at - door) * mix(1.0, 0.985, opened);
  vec2 p = base;
  for (int i = 0; i < 5; i++) {
    // The 1200 × 630 pupil-free frame is the centred crop of the 4:3 entrance view.
    float near = texture2D(nearness, vec2(p.x, 0.15 + 0.7 * p.y)).r;
    p = base + (near - 0.3) * slide - (base - door) * walk * (0.35 + near);
  }
  gl_FragColor = vec4(texture2D(photo, clamp(p, 0.001, 0.999)).rgb, 1.0);
}`]]){let n=o.createShader(e);o.shaderSource(n,t),o.compileShader(n),o.attachShader(s,n)}if(o.linkProgram(s),!o.getProgramParameter(s,o.LINK_STATUS))return;o.useProgram(s),o.bindBuffer(o.ARRAY_BUFFER,o.createBuffer()),o.bufferData(o.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),o.STATIC_DRAW);let c=o.getAttribLocation(s,`corner`);o.enableVertexAttribArray(c),o.vertexAttribPointer(c,2,o.FLOAT,!1,0,0);let l=e=>o.getUniformLocation(s,e),u=(e,t,n)=>{o.activeTexture(o.TEXTURE0+e),o.bindTexture(o.TEXTURE_2D,o.createTexture()),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_WRAP_S,o.CLAMP_TO_EDGE),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_WRAP_T,o.CLAMP_TO_EDGE),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MIN_FILTER,o.LINEAR),o.texImage2D(o.TEXTURE_2D,0,o.RGB,o.RGB,o.UNSIGNED_BYTE,t),o.uniform1i(l(n),e)};u(0,r,`photo`),u(1,i,`nearness`);let[d,f,p,m,h]=[`slide`,`walk`,`opened`,`crop`,`origin`].map(l),g=()=>{let{clientWidth:e,clientHeight:t}=n,i=Math.min(devicePixelRatio||1,1.5);a.width=Math.round(e*i),a.height=Math.round(t*i),o.viewport(0,0,a.width,a.height);let s=r.naturalWidth/r.naturalHeight,c=Math.min(1,e/t/s),l=Math.min(1,s/(e/t)),[u,d]=getComputedStyle(r).objectPosition.split(` `).map(e=>parseFloat(e)/100);o.uniform2f(m,c,l),o.uniform2f(h,(1-c)*(u||.5),(1-l)*(d||.5))},_={x:-1,y:-.35,z:.5,open:0},v={x:0,y:0,z:0,open:1},y=!0,b=!1,x=0,S=0,C=()=>{o.uniform2f(d,_.x*.012*_.open,_.y*.009*_.open),o.uniform1f(f,_.z*.04*_.open),o.uniform1f(p,_.open),o.drawArrays(o.TRIANGLE_STRIP,0,4),t.style.setProperty(`--look-x`,(_.x*_.open).toFixed(4)),t.style.setProperty(`--look-y`,(_.y*_.open).toFixed(4))},w=e=>{let t=1-Math.exp(-Math.min(64,e-(S||e-16))/260);S=e;let n=0;for(let e of[`x`,`y`,`z`,`open`]){let r=v[e]-_[e];_[e]+=r*t,n=Math.max(n,Math.abs(r))}C(),x=n>.002&&y&&!b?requestAnimationFrame(w):0},T=()=>{x||!y||b||(S=0,x=requestAnimationFrame(w))},E=()=>{v.z=Math.min(1,Math.max(0,scrollY/Math.max(1,t.offsetTop+t.offsetHeight))),T()};addEventListener(`scroll`,E,{passive:!0}),matchMedia(`(hover: hover) and (pointer: fine)`).matches&&(t.addEventListener(`pointermove`,e=>{let n=t.getBoundingClientRect();v.x=(e.clientX-n.left)/n.width*2-1,v.y=(e.clientY-n.top)/n.height*2-1,T()},{passive:!0}),t.addEventListener(`pointerleave`,()=>{v.x=0,v.y=0,T()}));let D=()=>{b=!0,a.remove(),n.classList.remove(`is-deep`),t.style.removeProperty(`--look-x`),t.style.removeProperty(`--look-y`)};a.addEventListener(`webglcontextlost`,D),matchMedia(`(prefers-reduced-motion: reduce)`).addEventListener(`change`,e=>{e.matches&&D()}),r.closest(`picture`).after(a),n.classList.add(`is-deep`),E(),new ResizeObserver(()=>{b||(g(),C())}).observe(n),new IntersectionObserver(([e])=>{y=e.isIntersecting,T()}).observe(n)}export{t as openDepthWindow};