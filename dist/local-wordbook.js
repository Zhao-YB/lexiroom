export async function loadLocalWordbook(){
 if(!['localhost','127.0.0.1'].includes(location.hostname))return null;
 const response=await fetch('/.local/vocabulary.xlsx',{cache:'no-store',signal:AbortSignal.timeout(10000)});
 if(response.status===404)return null;
 if(!response.ok)throw Error('本机生词本读取失败');
 return new File([await response.blob()],'local-vocabulary.xlsx',{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
}
