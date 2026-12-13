const fs=require('fs');const lib=fs.readFileSync('node_modules/mqtt/dist/mqtt.min.js','utf8');
if(lib.includes('</script'))throw new Error('script close in lib');
const out=fs.readFileSync('src.html','utf8').replace('/*MQTT*/',()=>lib);
fs.mkdirSync('out',{recursive:true});fs.writeFileSync('out/index.html',out);console.log('built',out.length);
