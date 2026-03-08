const fs = require('fs');
const path = 'src/components/features/RelationshipGraph.tsx';
let content = fs.readFileSync(path,'utf8');
// remove second style block
content = content.replace(/\s*style=\{\{\s*background:[^}]*\}\}/g,'');
// add background properties after zIndex
content = content.replace(/(zIndex: 50,)([\s\S]*?\}\})/, (m,p1,p2)=>{
  return p1 + '\n                            background: "#1d1a16",' +
         '\n                            border: "1px solid #3d3328",' +
         '\n                            color: "#f5ede0",' + p2;
});
fs.writeFileSync(path,content);
