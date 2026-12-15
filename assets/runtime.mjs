// Every preview is an opaque-origin sandbox. Requests and external resources are blocked.
export function previewDocument(project,source,token,runTests=false){
 const scriptSafe=text=>text.replace(/<\/script/gi,'<\\/script');
 const styleSafe=text=>text.replace(/<\/style/gi,'<\\/style');
 const bridge=`const questToken=${JSON.stringify(token)}; const send=(type,data)=>parent.postMessage({questToken,type,...data},'*'); window.addEventListener('error',event=>send('error',{message:event.message})); window.addEventListener('unhandledrejection',event=>send('error',{message:String(event.reason)}));`;
 const tests=runTests?`(async()=>{${project.testSource}\ntry{${project.checks}}catch(error){assert(false,error.message);}send('checks',{results});})();`:`send('ready',{message:'Preview running. Interact with its real controls.'});`;
 // testSource contains helpers plus checks for standalone documentation; only inject helpers once.
 const helper=project.testSource.slice(0,project.testSource.length-project.checks.length);
 const runner=runTests?`(async()=>{${helper}\ntry{${project.checks}}catch(error){assert(false,error.message);}send('checks',{results});})();`:tests;
 return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; form-action 'none'; base-uri 'none'"><style>${styleSafe(source.css)}</style></head><body>${source.html}<script>${scriptSafe(bridge)}</script><script>${scriptSafe(source.js)}</script><script>${scriptSafe(runner)}</script></body></html>`;
}
export function standaloneHTML(project,source){return `<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${project.title.replaceAll('&','&amp;').replaceAll('<','&lt;')}</title><style>${source.css.replace(/<\/style/gi,'<\\/style')}</style></head><body>${source.html}<script>${source.js.replace(/<\/script/gi,'<\\/script')}</script></body></html>`;}
