// Inlines the mqtt.js browser bundle into src/game.html and writes ../index.html (the page GitHub Pages serves).
const fs=require('fs'),path=require('path');const root=path.join(__dirname,'..');
const lib=fs.readFileSync(path.join(root,'node_modules/mqtt/dist/mqtt.min.js'),'utf8');
if(lib.includes('</script'))throw new Error('script close in lib');
const out=fs.readFileSync(path.join(__dirname,'game.html'),'utf8').replace('/*MQTT*/',()=>lib);
fs.writeFileSync(path.join(root,'index.html'),out);console.log('built',out.length);
// The copy published inside Claude: no relay library (one device), bots use the viewer's Claude.
fs.mkdirSync(path.join(root,'build'),{recursive:true});fs.writeFileSync(path.join(root,'build','claude-copy.html'),fs.readFileSync(path.join(__dirname,'game.html'),'utf8').replace('/*MQTT*/',''));
