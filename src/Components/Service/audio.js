// grabacion simple a blob
export async function recordOnce(ms=2000){
  if(!navigator.mediaDevices?.getUserMedia) throw new Error("audio no disponible");
  const stream = await navigator.mediaDevices.getUserMedia({audio:true});
  const rec = new MediaRecorder(stream);
  const chunks=[];
  return new Promise((resolve,reject)=>{
    rec.ondataavailable=e=>chunks.push(e.data);
    rec.onerror=reject;
    rec.onstop=()=>{
      stream.getTracks().forEach(t=>t.stop());
      resolve(new Blob(chunks,{type:"audio/webm"}));
    };
    rec.start();
    setTimeout(()=>rec.stop(), ms);
  });
}
