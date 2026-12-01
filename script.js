var EMBEDDED_METIS_KEY = "tpsg-OgScobvE9uEgcZRg54DVqSoEVXn5mlV";
var EMBEDDED_GENERAL_KEY = "sk-r0D5jXRcBFK3N03s72mXBWejWxyzjsknRvuqxSXWv91lI4dP";
var FIXED_MODEL = "gpt-4o-mini";
var METIS_URLS = ["https://api.metisai.ir/v1/chat", "https://api.metisai.ir/openai/v1/chat/completions"];
var GENERAL_URLS = ["https://api.openai.com/v1/chat/completions", "https://1xai.ir/v1/chat/completions"];
(function(){
var cv = document.getElementById("stars");
var cx = cv.getContext("2d");
var stars = [];
function rs(){ cv.width = innerWidth; cv.height = innerHeight; }
rs(); addEventListener("resize", rs);
for(var i=0;i<160;i++) stars.push({x:Math.random()*2000,y:Math.random()*2000,r:Math.random()*1.8+.4,s:Math.random()*.5+.1,tw:Math.random()*6});
(function anim(){
cx.clearRect(0,0,cv.width,cv.height);
for(var k=0;k<stars.length;k++){
var p = stars[k]; p.y += p.s; p.tw += .03;
if(p.y > cv.height) p.y = 0;
cx.globalAlpha = .5 + Math.sin(p.tw)*.5;
cx.beginPath(); cx.arc(p.x%cv.width,p.y,p.r,0,7);
cx.fillStyle = k%4===0 ? "#c4b5fd" : "#fff"; cx.fill();
}
cx.globalAlpha = 1;
requestAnimationFrame(anim);
})();
})();
var tempEl = document.getElementById("temp");
var tempVal = document.getElementById("tempVal");
var msgEl = document.getElementById("messages");
var inputEl = document.getElementById("input");
var statusEl = document.getElementById("status");
var previewEl = document.getElementById("preview");
var sendBtn = document.getElementById("send");
var obWrap = document.getElementById("onboarding");
var userNameEl = document.getElementById("userName");
var userEmailEl = document.getElementById("userEmail");
var obError = document.getElementById("obError");
var pendingImages = [];
var pendingFiles = [];
var profile = null;
try{ profile = JSON.parse(localStorage.getItem("arzan_profile") || "null"); }catch(e){}
var history = [{role:"system",content:"تو ارزون هوش هستی، فقط با مدل ChatGPT جواب می‌دهی. فارسی، صمیمی و دقیق باش."}];
function getGreeting(){
if(profile && profile.name) return "سلام " + profile.name + "! من ChatGPT ارزون هوش هستم 🌌 بنویس تا جواب بدهم.";
return "سلام! من ChatGPT ارزون هوش هستم 🌌 بنویس تا جواب بدهم.";
}
if(profile && profile.name && profile.email){
obWrap.classList.add("hide");
setTimeout(function(){ obWrap.style.display = "none"; }, 500);
}
tempEl.oninput = function(){ tempVal.textContent = tempEl.value; };
document.getElementById("startBtn").onclick = function(e){
var btn = e.currentTarget;
softRipple(btn, e);
var n = userNameEl.value.trim();
var m = userEmailEl.value.trim();
if(n.length < 2){ obError.textContent = "یه اسم بذار، حداقل ۲ حرف"; return; }
if(!/.+@.+\..+/.test(m)){ obError.textContent = "ایمیل درست وارد کن"; return; }
profile = {name:n, email:m};
localStorage.setItem("arzan_profile", JSON.stringify(profile));
history[0].content = "تو ارزون هوش هستی. کاربر " + n + " نام دارد. فارسی و صمیمی جواب بده.";
obWrap.classList.add("hide");
setTimeout(function(){ obWrap.style.display = "none"; }, 500);
msgEl.innerHTML = "";
addMsg(getGreeting(), "bot");
statusEl.textContent = "خوش اومدی " + n + " ✨";
inputEl.focus();
};
document.getElementById("clear").onclick = function(e){
softRipple(e.currentTarget, null);
msgEl.innerHTML = "";
history = history.slice(0,1);
pendingImages = []; pendingFiles = []; renderPreview();
addMsg(getGreeting(), "bot");
};
function softRipple(btn, ev){
if(!btn) return;
if(ev && ev.clientX){
var r = btn.getBoundingClientRect();
var s = document.createElement("span");
s.className = "ripple";
var size = Math.max(r.width, r.height);
s.style.width = s.style.height = size + "px";
s.style.left = (ev.clientX - r.left - size/2) + "px";
s.style.top = (ev.clientY - r.top - size/2) + "px";
btn.appendChild(s);
setTimeout(function(){ s.remove(); }, 700);
}
}
sendBtn.addEventListener("click", function(ev){ softRipple(sendBtn, ev); doSend(); });
document.getElementById("imgBtn").onclick = function(){ document.getElementById("imgInput").click(); };
document.getElementById("fileBtn").onclick = function(){ document.getElementById("fileInput").click(); };
document.getElementById("imgInput").onchange = function(e){
var f = e.target.files[0]; if(!f) return;
if(f.size > 4*1024*1024){ alert("عکس حداکثر ۴ مگ باشد"); return; }
var r = new FileReader();
r.onload = function(){ pendingImages.push({name:f.name,dataUrl:r.result}); renderPreview(); };
r.readAsDataURL(f); e.target.value = "";
};
document.getElementById("fileInput").onchange = function(e){
var f = e.target.files[0]; if(!f) return;
var r = new FileReader();
r.onload = function(){
var t = String(r.result||"");
if(t.length>50000) t = t.slice(0,50000)+"\n...[برش خورد]";
pendingFiles.push({name:f.name,text:t}); renderPreview();
};
r.readAsText(f); e.target.value = "";
};
function renderPreview(){
previewEl.innerHTML = "";
pendingImages.forEach(function(im,i){
var d = document.createElement("div"); d.className="preview-item";
var img = document.createElement("img"); img.src = im.dataUrl;
var s = document.createElement("span"); s.textContent = im.name;
var b = document.createElement("button"); b.textContent="حذف";
b.onclick = function(){ pendingImages.splice(i,1); renderPreview(); };
d.appendChild(img); d.appendChild(s); d.appendChild(b); previewEl.appendChild(d);
});
pendingFiles.forEach(function(fl,i){
var d = document.createElement("div"); d.className="preview-item";
var s = document.createElement("span"); s.textContent = "فایل: "+fl.name;
var b = document.createElement("button"); b.textContent="حذف";
b.onclick = function(){ pendingFiles.splice(i,1); renderPreview(); };
d.appendChild(s); d.appendChild(b); previewEl.appendChild(d);
});
}
function addMsg(text, cls, images){
var d = document.createElement("div");
d.className = "msg "+cls; d.textContent = text;
if(images && images.length){
images.forEach(function(src){
var im = document.createElement("img"); im.src = src; d.appendChild(im);
});
}
msgEl.appendChild(d); msgEl.scrollTop = msgEl.scrollHeight;
return d;
}
function buildUserContent(text){
var full = text||"";
pendingFiles.forEach(function(fl){ full += "\n\n[محتوای فایل "+fl.name+"]:\n"+fl.text; });
if(pendingImages.length===0) return full||"سلام";
var parts = [{type:"text",text:full||"این عکس را توصیف کن"}];
pendingImages.forEach(function(im){ parts.push({type:"image_url",image_url:{url:im.dataUrl}}); });
return parts;
}
function friendlyError(raw){
var t = (raw||"").toLowerCase();
if(t.includes("insufficient")) return "شارژ این کلید تمام شده. پنل متیس را شارژ کن.";
if(t.includes("401")||t.includes("invalid")||t.includes("unauthorized")) return "کلید معتبر نیست (401). کلید تازه بگذار.";
if(t.includes("failed to fetch")) return "به شبکه وصل نشد. فیلترشکن را خاموش کن و دوباره بزن.";
return (raw||"خطای نامشخص").slice(0,300);
}
async function postTo(urls, key, payload){
var last = "اتصال ناموفق بود";
for(var i=0;i<urls.length;i++){
try{
var res = await fetch(urls[i],{method:"POST",headers:{"Content-Type":"application/json","Authorization":"Bearer "+key},body:JSON.stringify(payload)});
var txt = await res.text();
if(txt.trim().startsWith("<")||txt.includes("405 Not Allowed")){ last = "آدرس جواب نداد"; continue; }
var data = null;
try{ data = JSON.parse(txt); }catch(err){ throw new Error(txt.slice(0,300)); }
if(!res.ok){
var m = (data&&data.error&&(data.error.message||data.error.code))?JSON.stringify(data.error):txt;
throw new Error(m.slice(0,400));
}
if(data.choices&&data.choices[0]&&data.choices[0].message) return data.choices[0].message.content;
if(typeof data.message==="string") return data.message;
if(data.reply) return data.reply;
throw new Error("پاسخ نامعتبر بود");
}catch(e){ last = e.message; if(last.toLowerCase().includes("insufficient")||last.includes("401")) throw new Error(last); }
}
throw new Error(last);
}
async function doSend(){
var text = inputEl.value.trim();
if(!text && pendingImages.length===0 && pendingFiles.length===0) return;
var content = buildUserContent(text);
var showImgs = pendingImages.map(function(x){return x.dataUrl;});
addMsg((text||"ارسال عکس")+(pendingFiles.length?" ["+pendingFiles.length+" فایل]":""),"user",showImgs);
history.push({role:"user",content:content});
inputEl.value=""; pendingImages=[]; pendingFiles=[]; renderPreview();
var loading = addMsg("ChatGPT در حال فکر کردن... ✨","bot");
sendBtn.classList.add("sending");
var temp = parseFloat(tempEl.value);
try{
var reply = "";
try{
reply = await postTo(METIS_URLS, EMBEDDED_METIS_KEY.trim(), {model:FIXED_MODEL,messages:history,temperature:temp});
statusEl.textContent = "وصل شد با ChatGPT ✨";
}catch(e1){
if(String(e1.message).toLowerCase().includes("insufficient")||String(e1.message).includes("401")) throw e1;
reply = await postTo(GENERAL_URLS, EMBEDDED_GENERAL_KEY.trim(), {model:FIXED_MODEL,messages:history,temperature:temp});
statusEl.textContent = "با درگاه دوم وصل شد ✨";
}
history.push({role:"assistant",content:reply});
loading.textContent = reply;
}catch(e){
loading.textContent = "خطا: "+friendlyError(e.message);
statusEl.textContent = "خطا در اتصال - شارژ را چک کن";
}
sendBtn.classList.remove("sending");
msgEl.scrollTop = msgEl.scrollHeight;
}
inputEl.addEventListener("keydown",function(e){ if(e.key==="Enter") doSend(); });
renderPreview();
addMsg(getGreeting(),"bot");