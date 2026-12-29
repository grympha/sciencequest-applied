export function cloudActions({logged,local,guest,remote,ready}){
 const load=logged&&ready&&remote,resume=logged&&local,copy=logged&&guest&&ready,fresh=logged&&ready&&!local&&!remote;
 return {load,resume,copy,fresh,sync:logged&&ready&&local,export:logged&&local,delete:logged&&ready&&remote,primary:load?'load':resume?'resume':copy?'copy':fresh?'fresh':null};
}
