function debounce(callback,delay){let timer;function debounced(...args){clearTimeout(timer);timer=setTimeout(()=>{timer=undefined;callback.apply(this,args);},delay);}debounced.cancel=()=>{clearTimeout(timer);timer=undefined;};return debounced;}
module.exports=debounce;
if(require.main===module){const log=debounce(value=>console.log('Executed:',value),400);log('first');log('final');console.log('Only "final" prints after about 400 ms.');}
