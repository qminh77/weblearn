import ts from 'typescript';

import { explainMarkup } from './trace-view.mjs';

const K = ts.SyntaxKind;
const short = (s, max = 105) => s.length <= max ? s : s.slice(0,max-1)+'…';
const text = node => node ? node.getText().replace(/\s+/g,' ').trim() : '';
const name = node => short(text(node));
const line = node => node.getSourceFile().getLineAndCharacterOfPosition(node.getStart()).line+1;
const end = node => node.getSourceFile().getLineAndCharacterOfPosition(node.end-1).line+1;
const words = {
  '===':'bằng cả giá trị và kiểu với', '!==':'khác giá trị hoặc khác kiểu với',
  '==':'bằng sau khi cho phép đổi kiểu với', '!=':'khác sau khi cho phép đổi kiểu với',
  '>':'lớn hơn', '<':'nhỏ hơn', '>=':'lớn hơn hoặc bằng', '<=':'nhỏ hơn hoặc bằng',
  'instanceof':'là một thể hiện của', 'in':'là một khóa trong',
};
const logic = new Set(['&&','||','??','&&=','||=','??=']);
const first = node => ts.isBlock(node) ? node.statements[0] : node;
const owner = node => ts.findAncestor(node,ts.isFunctionLike);
const fnName = fn => fn?.name ? name(fn.name) : fn?.parent?.name ? name(fn.parent.name) : 'hàm nhận vào ở dòng '+line(fn);
function test(node) {
  if(ts.isParenthesizedExpression(node)) return test(node.expression);
  if(ts.isPrefixUnaryExpression(node) && node.operator===K.ExclamationToken) {
    const x=node.operand;
    if(ts.isCallExpression(x)) return 'kết quả gọi '+name(x)+' được coi là sai';
    return name(x)+' có giá trị được coi là sai (như false, 0, chuỗi rỗng, null hoặc undefined)';
  }
  if(ts.isBinaryExpression(node)) {
    const op=text(node.operatorToken);
    if(words[op]) return name(node.left)+' '+words[op]+' '+name(node.right);
    if(op==='&&'||op==='||') return (op==='&&'?'tất cả các vế của ':'ít nhất một vế của ')+name(node)+' đúng';
  }
  if(ts.isCallExpression(node)) {
    const arg=name(node.arguments[0]);
    const target=ts.isPropertyAccessExpression(node.expression)?name(node.expression.expression):'';
    switch(text(node.expression.name)){
      case 'includes':return target+' chứa '+arg;
      case 'has':return target+' có khóa hoặc phần tử '+arg;
      case 'test':return arg+' khớp mẫu '+target;
      case 'some':return 'ít nhất một phần tử trong '+target+' thỏa '+arg;
      case 'every':return 'mọi phần tử trong '+target+' đều thỏa '+arg;
      case 'startsWith':return target+' bắt đầu bằng '+arg;
      case 'endsWith':return target+' kết thúc bằng '+arg;
    }
    return 'kết quả gọi '+name(node)+' được coi là đúng';
  }
  if(text(node).endsWith('.length')) return name(node.expression)+' có ít nhất một phần tử';
  return name(node)+' được coi là đúng';
}

function errorPath(node) {
  for(let p=node.parent;p && !ts.isFunctionLike(p);p=p.parent) {
    if(ts.isTryStatement(p) && p.catchClause && node.end<=p.tryBlock.end)
      return 'Chuyển vào catch ở dòng '+line(p.catchClause)+'.';
  }
  return 'Lỗi đi ra khỏi hàm hiện tại để nơi gọi xử lý.';
}
function action(node) {
  if(!node) return '';
  if(ts.isReturnStatement(node)) {
    const value = node.expression;
    return (value?'Trả '+name(value):'Trả undefined')+' và kết thúc hàm này sau các khối finally nếu có.';
  }
  if(ts.isThrowStatement(node)) return 'Ném '+name(node.expression)+'. '+errorPath(node);
  if(ts.isContinueStatement(node)) return 'Bỏ phần còn lại của lượt này, chuyển sang lượt kế tiếp.';
  if(ts.isBreakStatement(node)) return 'Thoát vòng lặp hoặc khối switch hiện tại.';
  if(ts.isIfStatement(node)) return 'Kiểm tra tiếp xem '+test(node.expression)+' hay không.';
  if(ts.isIterationStatement(node,false)) return 'Bắt đầu vòng lặp '+node.getSourceFile().text.slice(node.getStart(),node.statement.getStart()).trim()+'.';
  if(ts.isTryStatement(node)) return 'Vào try để thực hiện các lệnh có thể phát sinh lỗi.';
  if(ts.isVariableStatement(node)) {
    const d=node.declarationList.declarations[0];
    return d.initializer ? 'Tính '+name(d.initializer)+' rồi gán cho '+name(d.name)+'.' : 'Khai báo '+name(d.name)+' để nhận giá trị sau.';
  }
  if(ts.isFunctionDeclaration(node)) return 'Khai báo hàm '+name(node.name)+'. Thân hàm chạy khi có lời gọi.';
  if(ts.isExpressionStatement(node)) {
    const e=node.expression;
    if(ts.isBinaryExpression(e)&&text(e.operatorToken)==='=') return 'Gán '+name(e.right)+' cho '+name(e.left)+'.';
    return 'Thực hiện '+name(e)+'.';
  }
  return 'Xét '+name(node)+'.';
}

// Continue at the next reachable sibling, never inside the skipped else or a different function.
function after(node) {
  for(let p=node;p?.parent;p=p.parent) {
    const up=p.parent;
    if(ts.isFunctionLike(up)) return {message:'Đã tới cuối '+fnName(up)+'. Nếu không có return, hàm kết thúc với undefined.'};
    if(ts.isIterationStatement(up,false)) return {target:up,message:'Quay lại vòng lặp để xét lượt kế tiếp.'};
    if(ts.isTryStatement(up)&&up.finallyBlock && p!==up.finallyBlock) return {target:up.finallyBlock,message:'Chạy khối finally trước khi ra khỏi try.'};
    if(up.statements) {
      const i=up.statements.indexOf(p);
      if(i>=0 && i+1<up.statements.length) return {target:up.statements[i+1]};
    }
  }
  return {message:'Kết thúc phần mã cấp tệp.'};
}
function branch(row,question,yes,no) {
  const entry={question,yes,no};
  if(!row.decision) row.decision=entry;
  else (row.more ??= []).push(entry);
}
const methods = {
  map:'Biến mỗi phần tử thành một giá trị mới và thu lại thành mảng.',
  filter:'Giữ phần tử khi hàm kiểm tra trả về giá trị đúng, loại khi sai.',
  find:'Dừng ở phần tử đầu tiên thỏa điều kiện. Nếu không có thì trả undefined.',
  some:'Gặp một phần tử đạt thì dừng với true. Không có phần tử đạt thì trả false.',
  every:'Gặp một phần tử sai thì dừng với false. Mảng rỗng cũng trả true.',
  reduce:'Lấy kết quả của lượt trước làm đầu vào của lượt hiện tại.',
  forEach:'Gọi hàm cho từng phần tử, bỏ qua giá trị trả về của hàm đó.',
  get:'Đọc giá trị theo khóa.', has:'Kiểm tra một khóa hoặc phần tử có tồn tại.',
  set:'Gắn giá trị với khóa đã cho.', push:'Thêm vào cuối mảng và trả độ dài mới.',
  slice:'Lấy một phần dữ liệu từ vị trí đầu đến trước vị trí kết thúc.',
  split:'Tách chuỗi theo dấu phân cách.', trim:'Bỏ khoảng trắng ở hai đầu.',
  replace:'Thay phần khớp trong chuỗi và trả chuỗi mới.', test:'Kiểm tra mẫu có khớp chuỗi hay không.',
  transaction:'Dùng chung một giao dịch. Nếu lỗi thoát ra ngoài hàm xử lý thì hoàn tác các thay đổi.',
  where:'Thêm điều kiện lọc bản ghi.', whereIn:'Chỉ nhận những giá trị có trong tập đã chọn.',
  join:'Ghép dữ liệu theo điều kiện nối.', leftJoin:'Nối thêm thông tin, vẫn giữ hàng bên trái khi không khớp.',
  select:'Chọn các cột cần đọc.', first:'Chỉ lấy hàng đầu tiên. Không tìm thấy thì nhận undefined.',
  orderBy:'Xác định thứ tự các hàng.', limit:'Giới hạn số hàng trả về.', offset:'Bỏ qua số hàng đầu trước khi lấy kết quả.',
  forUpdate:'Khóa hàng trong giao dịch để tránh hai thao tác cùng sửa dữ liệu cũ.',
  insert:'Thêm bản ghi.', update:'Sửa các hàng thỏa điều kiện lọc.', del:'Xóa các hàng thỏa điều kiện lọc.',
  returning:'Lấy các cột sau thao tác ghi.', raw:'Truyền câu SQL và các tham số tới trình tạo truy vấn.',
  addEventListener:'Đăng ký hàm xử lý. Hàm sẽ chạy khi sự kiện xảy ra.',
  querySelector:'Tìm phần tử đầu tiên khớp bộ chọn, trả null nếu không có.',
  querySelectorAll:'Tìm danh sách các phần tử khớp bộ chọn.',
  render:'Dùng dữ liệu để dựng HTML từ mẫu giao diện.', redirect:'Yêu cầu trình duyệt chuyển sang địa chỉ khác.',
  status:'Đặt mã phản hồi HTTP.', json:'Trả dữ liệu JSON cho phía gọi.',
  'Promise.all':'Chờ tất cả kết quả. Một tác vụ bị từ chối làm cả nhóm báo lỗi.',
  'Promise.allSettled':'Chờ từng tác vụ xong và giữ riêng cả kết quả thành công lẫn lỗi.',
  'JSON.parse':'Đọc chuỗi JSON thành giá trị JavaScript. Sai định dạng sẽ ném lỗi.',
  'JSON.stringify':'Chuyển dữ liệu thành chuỗi JSON.',
};
function describeCall(node) {
  const prop = node.expression;
  const key = text(prop);
  const method = text(prop.name);
  const a=node.arguments.map(name);
  if(method==='toString') return 'Đổi giá trị sang chuỗi'+(a[0]?' với tham số '+a[0]:'')+'.';
  if(key.startsWith('assert.')) {
    const check={equal:'bằng',deepEqual:'giống cả cấu trúc và giá trị với',notEqual:'khác',match:'khớp mẫu',doesNotMatch:'không khớp mẫu',rejects:'bị từ chối với lỗi khớp',ok:'được coi là đúng'}[method];
    if(check) return 'Kiểm thử yêu cầu '+a[0]+' '+check+(method!=='ok'&&a[1]?' '+a[1]:'')+'. Nếu sai, phép kiểm thử báo lỗi.';
  }
  if(key==='status'&&a[1]) return 'Kiểm tra phản hồi của '+a[0]+' có mã HTTP '+a[1]+'. Mã khác làm ca kiểm thử thất bại.';
  if(/^(router|app)\./.test(key) && ts.isPropertyAccessExpression(node.parent) && ts.isCallExpression(node.parent.parent)) return;
  if(/^(router|app)\.(get|post|all|use|route|put|delete)\b/.test(key))
    return 'Đăng ký '+short(text(node),145)+'. Các hàm xử lý chạy khi có yêu cầu khớp, theo thứ tự đăng ký nếu hàm trước gọi next.';
  if(method==='join' && a.length<=1 && !key.includes('db.')) return 'Nối các phần tử thành chuỗi, dùng '+(a[0]||'dấu phẩy')+' làm dấu phân cách.';
  if(method==='json' && !a.length) return 'Đọc nội dung phản hồi rồi chuyển JSON thành dữ liệu JavaScript.';
  return Object.hasOwn(methods,key) ? methods[key] : Object.hasOwn(methods,method) ? methods[method] : undefined;
}

function extraSyntax(s,token,start) {
  const node=ts.findAncestor(token,x=>ts.isCallExpression(x)||ts.isArrayLiteralExpression(x)||ts.isObjectLiteralExpression(x));
  if(s.startsWith('(SELECT')) return 'Truy vấn con lấy kết quả riêng cho hàng đang xét. '+(s.includes('count(')?'count(*) đếm số hàng khớp.':'Đọc các cột sau SELECT.');
  if(s.startsWith('export ')) return 'Công khai các tên trong '+short(s)+' để tệp khác có thể import và dùng lại.';
  if(s.startsWith('else')) return 'Chỉ chạy khối này nếu điều kiện if tương ứng sai.';

  if(!s || s.startsWith('//')) return;
  if(/^[})\]]/.test(s)) {
    const close={')':'danh sách đối số hoặc biểu thức trong ngoặc',']':'mảng hoặc chỉ mục','}':'đối tượng hoặc khối lệnh'};
    return 'Khép '+close[s[0]]+' đã mở ở dòng '+line(token.parent)+'.'+(s.endsWith(';')?' Dấu chấm phẩy kết thúc câu lệnh.':'');
  }
  if(/^(?:['"`])?SELECT\b/i.test(s)) return 'SELECT lấy kết quả từ cơ sở dữ liệu.'+(s.includes('?')?' Các dấu ? nhận tham số theo đúng thứ tự trong mảng đi kèm.':'')+(s.includes('count(')?' count đếm số hàng thỏa điều kiện.':'');
  if(/^FROM /i.test(s)) return 'Đọc dữ liệu từ '+short(s.slice(5))+'. Tên rút gọn phía sau nguồn giúp tham chiếu cột trong truy vấn.';
  if(/^(LEFT )?JOIN /i.test(s)) return 'Ghép '+s.split(/JOIN /i)[1].split(' ')[0]+' theo điều kiện ON. '+(/^LEFT/i.test(s)?'Nếu thiếu dữ liệu bên phải, vẫn giữ dòng bên trái và điền null.':'Chỉ các cặp khớp điều kiện mới được giữ.');
  if(/^(WHERE|AND|OR) /i.test(s)) return 'Lọc theo '+short(s)+'. '+(s.startsWith('OR ')?'Một vế đúng là đủ trong nhóm OR.':'Chỉ các dòng thỏa điều kiện được chọn.');
  if(/^ORDER BY /i.test(s)) return 'Sắp kết quả theo '+short(s.slice(9))+'. DESC đảo sang thứ tự giảm dần.';
  if(/^count\(/i.test(s)) return 'Đếm các giá trị không null trong '+s.split(' AS ')[0]+'.';
  if(/^:/.test(s)) return 'Vế sau dấu hai chấm được chọn khi điều kiện ở trước dấu ? là sai. Đọc từ dòng '+start+'.';
  if(ts.findAncestor(token,ts.isImportDeclaration)) return 'Đưa các tên '+short(s)+' vào phạm vi tệp để sử dụng ở dưới. Xem nguồn import từ dòng '+start+'.';
  if(ts.findAncestor(token,ts.isTemplateExpression) || ts.isNoSubstitutionTemplateLiteral(token)) return 'Đây là một phần chuỗi nhiều dòng. Nội dung này được đưa vào dữ liệu của ứng dụng, JavaScript không chạy nó như một lệnh.';
  if(node && ts.isArrayLiteralExpression(node)) return 'Các phần tử của mảng được đưa vào theo thứ tự viết. Mảng bắt đầu ở dòng '+line(node)+'.';
  if(node && ts.isCallExpression(node))return 'Đây là đối số của '+name(node.expression)+' ở dòng '+line(node)+'.'+(/ as /i.test(s)?' Phần sau AS là tên cột dùng khi đọc kết quả.':'');
}

export function annotate(files,read) {
  const paths=new Map();
  const rows=new Map();
  const source=new Map();

  for(const [id,file] of Object.entries(files)) {
    const key='/'+file.path;
    if(!paths.has(key)) paths.set(key,[]);
    paths.get(key).push(id);
    rows.set(id,new Map(file.groups.flat().map(r=>[r.number,r])));
    if(key.endsWith('.js')&&!source.has(key)) source.set(key,ts.createSourceFile(key,read(file.path),ts.ScriptTarget.Latest,true,ts.ScriptKind.JS));
  }
  const opts={allowJs:true,noLib:true,noEmit:true,module:ts.ModuleKind.ESNext,moduleResolution:ts.ModuleResolutionKind.Bundler};
  const host={...ts.createCompilerHost(opts),getCurrentDirectory:()=> '/',getSourceFile:f=>source.get(f),fileExists:f=>source.has(f),directoryExists:()=>true,readFile:f=>source.get(f)?.text};
  const program=ts.createProgram([...source.keys()],opts,host);
  const checker=program.getTypeChecker();
  function definition(expr) {
    const symbol=checker.getSymbolAtLocation(expr);
    if(!symbol) return;
    const actual=symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol):symbol;
    let decl=actual.valueDeclaration;
    if(decl && ts.isShorthandPropertyAssignment(decl)) decl=checker.getShorthandAssignmentValueSymbol(decl)?.valueDeclaration;
    if(decl && ts.isPropertyAssignment(decl)) {
      const value=decl.initializer;
      decl=ts.isIdentifier(value)?checker.getSymbolAtLocation(value)?.valueDeclaration:value;
    }
    if(decl && ts.isVariableDeclaration(decl)) decl=decl.initializer;
    return decl && ts.isFunctionLike(decl)?decl:undefined;
  }
  if(program.getSyntacticDiagnostics().length) throw Error('Lỗi phân tích JavaScript');
  for(const [id,file] of Object.entries(files)) {
    const map=rows.get(id);
    const sf=source.get('/'+file.path);
    function link(row,label,target,n) {
      const dest=paths.get(target)?.find(f=>rows.get(f).has(n));
      if(!dest || (dest===id && n===row.number)) return;
      const links=file.links[row.number]??=[];
      if(!links.some(([,f,l])=>f===dest && l===n)) links.push([label+' · L'+n,dest,n]);
    }
    if(!sf) {explainMarkup(file,map,read(file.path),branch,link);continue;}
    for (const r of map.values()) if(r.decision) r.manualIf=true;
    function visit(node) {
      if(ts.isSourceFile(node)) { ts.forEachChild(node,visit);return; }
      const n=line(node);
      const row=map.get(n);
      const note=(message,target=row)=>{if(target && message) (target.syntax??=new Set()).add(message);};
      function go(item,label) {
        const {target,message}=item;
        if(!target) return message;
        const num=line(target);
        if(!map.has(num)) return 'Tiếp tục ở dòng '+num+' ngoài trích đoạn.';
        link(row,label,sf.fileName,num);
        return 'Dòng '+num+'. '+(message||action(target));
      }
      if(row) {
        if(ts.isSwitchStatement(node)) note('So '+name(node.expression)+' lần lượt với từng case. Nếu không có giá trị khớp thì đi đến default khi có.');
        if(ts.isDefaultClause(node)) note('Nhánh mặc định xử lý các kiểu dữ liệu còn lại.');
        if(ts.isCaseClause(node)) {
          const list=node.parent.clauses;
          const next=list[list.indexOf(node)+1];
          const value=name(node.parent.parent.expression);
          note('So sánh '+value+' với '+name(node.expression)+' bằng ===.');
          branch(row,value+' bằng '+name(node.expression)+'?',go({target:first(node.statements[0])},'Khớp'),next?'Xét '+(ts.isDefaultClause(next)?'nhánh mặc định':'giá trị tiếp theo')+' ở dòng '+line(next)+'.':'Kết thúc switch.');
        }
        if(ts.isIfStatement(node)) {
          const a=first(node.thenStatement);
          const b=node.elseStatement && first(node.elseStatement);
          const yes=go(a?{target:a}:after(node),'Nếu đúng');
          const no=go(b?{target:b}:after(node),'Nếu sai');
          if(!row.manualIf || row.seenIf) branch(row,'Có phải '+test(node.expression)+'?',yes,no);
          row.seenIf=true;
          note('if chỉ chạy thân lệnh khi điều kiện đúng. '+(b?'Nếu sai, chạy else.':'Nếu sai, bỏ qua thân lệnh.'));
          for(let j=n+1;j<=end(node.expression);j++) {
            const r=map.get(j);
            if(r){note('Đây là phần tiếp của điều kiện bắt đầu ở dòng '+n+'.',r);link(r,'Xem cả điều kiện',sf.fileName,n);}
          }
        }
        if(ts.isConditionalExpression(node)) {
          const r=map.get(line(node.questionToken))??row;
          const label='Có phải '+test(node.condition)+'?';
          if(!r.manualIf || r.autoTernary) branch(r,label,'Chọn '+name(node.whenTrue)+'.','Chọn '+name(node.whenFalse)+'.');
          r.autoTernary=true;
          note('Dấu ? và : chọn đúng một trong hai biểu thức. Đúng dùng '+name(node.whenTrue)+', sai dùng '+name(node.whenFalse)+'.',r);
        }
        if(ts.isBinaryExpression(node)){
          const op=text(node.operatorToken);
          const r=map.get(line(node.operatorToken))??row;
          if(logic.has(op)){
            note(op+' chỉ tính vế phải khi '+(op.startsWith('??')?'vế trái là null hoặc undefined':op.startsWith('||')?'vế trái được coi là sai':'vế trái được coi là đúng')+'.');
            const left=name(node.left),right=name(node.right);
            const assign=op.endsWith('=')?' và gán kết quả lại cho '+left:'';
            const skip='Giữ giá trị bên trái, bỏ qua '+right+'.';
            const run='Đánh giá '+right+assign+'.';
            const q=op.startsWith('??')?left+' là null hoặc undefined?':left+' được coi là đúng?';
            const yes=op.startsWith('||')?skip:run;
            const no=op.startsWith('||')?run:skip;
            (r.parts??=[]).push({position:node.operatorToken.getStart(),question:op+' · '+q,yes,no});
          } else if(words[op]) note('So sánh xem '+test(node)+'.',r);
          else if(op==='+=') note('Cộng '+name(node.right)+' vào '+name(node.left)+' rồi lưu kết quả trở lại biến đó.');
          else if(op==='=') note('Ghi giá trị của '+name(node.right)+' vào '+name(node.left)+'.',r);
          else if(['+','-','*','/','%','**'].includes(op)) note(name(node.left)+' '+({'+':'cộng hoặc nối chuỗi với','-':'trừ','*':'nhân','/':'chia cho','%':'lấy phần dư khi chia cho','**':'lũy thừa bậc'})[op]+' '+name(node.right)+'.',r);
        }
        if(ts.isIterationStatement(node,false)) {
          const q=ts.isForOfStatement(node)||ts.isForInStatement(node)?'Còn phần tử hoặc khóa để đọc trong '+name(node.expression)+'?':node.expression?'Có phải '+test(node.expression)+'?':'Vòng lặp tiếp tục nếu chưa gặp lệnh thoát?';
          branch(row,q,go({target:first(node.statement)??node.statement},'Vào vòng lặp'),go(after(node),'Ra khỏi vòng lặp'));
        }
        if(ts.isFunctionLike(node)){
          const args=node.parameters.map(p=>name(p.name)).join(', ');
          note((ts.isArrowFunction(node)?'Dấu => tạo hàm':'Khai báo '+fnName(node))+(args?' nhận '+args:' không nhận tham số')+'. Thân hàm chạy khi được gọi.');
        }
        if(ts.isVariableDeclarationList(node)){
          note(node.flags & ts.NodeFlags.Const ? 'const giữ nguyên liên kết với giá trị. Nếu đó là mảng hoặc đối tượng, các phần tử bên trong vẫn có thể đổi.' : node.flags & ts.NodeFlags.Let ? 'let cho phép gán lại biến trong phạm vi khối.' : 'var khai báo biến trong phạm vi hàm.');
        }
        if(ts.isClassDeclaration(node)) note('Khai báo lớp '+name(node.name)+(node.heritageClauses?' kế thừa từ '+name(node.heritageClauses[0].types[0]):'')+'.');
        if(ts.isDeleteExpression(node)) note('Gỡ thuộc tính '+name(node.expression)+' khỏi đối tượng.');
        if(ts.isVariableDeclaration(node)) {
          if(node.initializer && ts.isBinaryExpression(node.initializer) && words[text(node.initializer.operatorToken)] && !row.decision){
            branch(row,'Có phải '+test(node.initializer)+'?',name(node.name)+' nhận true.',name(node.name)+' nhận false.');
          }
          note((ts.isObjectBindingPattern(node.name)||ts.isArrayBindingPattern(node.name)?'Tách '+name(node.name)+' từ ':'Đặt tên '+name(node.name)+' cho ')+(node.initializer?name(node.initializer):'giá trị sẽ gán sau')+'.');
        }
        if(ts.isImportDeclaration(node)) note('Nạp '+(name(node.importClause)||'mã khởi tạo')+' từ '+text(node.moduleSpecifier)+'.');
        if(ts.isPropertyAssignment(node)) note('Trường '+name(node.name)+' nhận '+name(node.initializer)+'.');
        if(ts.isShorthandPropertyAssignment(node)) note('Viết gọn '+name(node.name)+' thay cho '+name(node.name)+': '+name(node.name)+'.');
        if(ts.isSpreadAssignment(node)||ts.isSpreadElement(node)) note('Dấu ... đưa các thuộc tính hoặc phần tử của '+name(node.expression)+' vào đây.');
        if(ts.isPrefixUnaryExpression(node)&&node.operator===K.ExclamationToken) note('! đảo kết quả đúng sai của '+name(node.operand)+'.');
        if(node.questionDotToken) {
          const r=map.get(line(node.questionDotToken))??row;
          note('?. dừng truy cập nếu giá trị phía trước là null hoặc undefined, trả undefined thay vì báo lỗi.',r);
          (r.parts??=[]).push({position:node.questionDotToken.getStart(),question:name(node.expression)+' là null hoặc undefined?',yes:'Dừng chuỗi truy cập tại ?. và nhận undefined. Các lệnh khác trong hàm vẫn có thể chạy.',no:'Tiếp tục tính '+name(node)+'.'});
        }
        if(ts.isAwaitExpression(node)) note('await chờ '+name(node.expression)+' hoàn tất trước khi tiếp tục trong hàm này. Nếu bị từ chối, '+errorPath(node).replace(/^./,x=>x.toLowerCase()));
        if(ts.isTryStatement(node)) note('Thử chạy từ dòng '+line(first(node.tryBlock)??node.tryBlock)+'. '+(node.catchClause?'Nếu phát sinh lỗi, chuyển đến catch ở dòng '+line(node.catchClause)+'.':'Luôn đi qua finally.'));
        if(ts.isCatchClause(node)) note('catch nhận lỗi từ try. Khi không có lỗi, chương trình bỏ qua khối này.');
        if(ts.isCallExpression(node)) {
          const r=map.get(ts.isPropertyAccessExpression(node.expression)?line(node.expression.name):n)??row;
          const fn=ts.isPropertyAccessExpression(node.expression)?node.expression.name:node.expression;
          const dest=definition(fn);
          if(dest) link(r,'Mở '+name(fn),dest.getSourceFile().fileName,line(dest));
          if(/^(router|app)\./.test(text(node.expression))) {
            const handlers=[];
            for(const arg of node.arguments) {
              if(!ts.isIdentifier(arg)&&!ts.isPropertyAccessExpression(arg)) continue;
              const handler=definition(ts.isPropertyAccessExpression(arg)?arg.name:arg);
              if(!handler) continue;
              handlers.push(name(arg));
              link(r,'Xử lý '+name(arg),handler.getSourceFile().fileName,line(handler));
            }
            if(handlers.length) note('Khi khớp '+name(fn).toUpperCase()+', các hàm đã xác định được theo thứ tự là '+handlers.join(' → ')+'. Nếu một hàm trả phản hồi mà không gọi next thì chuỗi dừng tại đó.',r);
          }
          const desc=describeCall(node);
          if(desc) note(desc,r);
          else if(!ts.isCallExpression(node.expression) && !/^(router|app)\./.test(text(node.expression))) note('Gọi '+name(node.expression)+'(' +short(node.arguments.map(name).join(', '))+').',r);
        }
        if(ts.isReturnStatement(node) && node.expression && ts.isBinaryExpression(node.expression) && words[text(node.expression.operatorToken)] && !row.decision)
          branch(row,'Có phải '+test(node.expression)+'?','Kết thúc hàm và trả true.','Kết thúc hàm và trả false.');
        if(ts.isReturnStatement(node)||ts.isThrowStatement(node)||ts.isContinueStatement(node)||ts.isBreakStatement(node)) note(action(node));
        if(ts.isStatement(node)&&!ts.isBlock(node)&&!ts.isIfStatement(node)&&!ts.isIterationStatement(node,false)&&!ts.isReturnStatement(node)&&!ts.isThrowStatement(node)&&!ts.isBreakStatement(node)&&!ts.isContinueStatement(node)&&!ts.isFunctionDeclaration(node)&&!ts.isTryStatement(node)&&!ts.isImportDeclaration(node)) {
          const next=after(node);
          if(next.target && map.has(line(next.target))) {
            const r=map.get(end(node))??row;
            if(!/^(router|app)\./.test(text(node))) link(r,'Lệnh kế tiếp',sf.fileName,line(next.target));
          }
        }
      }
      if(ts.isBlock(node)) {
        const r=map.get(end(node));
        if(r && /^\s*[}\])]/.test(r.text)) note('Đóng khối mở ở dòng '+n+(ts.isFunctionLike(node.parent)?' của '+fnName(node.parent):'')+'.',r);
      }
      ts.forEachChild(node,visit);
    }
    visit(sf);
    for(const row of map.values()){
      delete row.autoTernary;
      delete row.manualIf;
      delete row.seenIf;
      if(row.parts) {
        row.parts.sort((a,b)=>a.position-b.position);
        for(const part of row.parts) delete part.position;
        if(!row.decision) {
          row.decision=row.parts.shift();
          if(!row.parts.length)delete row.parts;
        }
      }
      if(row.syntax) row.syntax=[...row.syntax];
      if(!row.syntax?.length) {
        const s=row.text.trim();
        const token=ts.getTokenAtPosition(sf,sf.getPositionOfLineAndCharacter(row.number-1,row.text.length-row.text.trimStart().length));
        const context=owner(token);
        const parent=ts.findAncestor(token,x=>ts.isStatement(x)||ts.isFunctionLike(x));
        const start=parent?line(parent):row.number;
        const hint=extraSyntax(s,token,start);
        row.syntax=[hint || (!s?'Dòng trống để tách nhóm lệnh. Không có thao tác nào chạy ở đây.':s.startsWith('//')?'Chú thích giải thích ý định của người viết. JavaScript bỏ qua dòng này.': 'Phần '+short(s,65)+' thuộc '+(context?fnName(context):'mã cấp tệp')+'. '+(start<row.number?'Đọc cùng câu lệnh bắt đầu ở dòng '+start+'.':'Đọc cùng khối '+file.notes[row.block].title+'.'))];
      }
    }
  }
}
