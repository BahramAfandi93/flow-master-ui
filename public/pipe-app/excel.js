/* Запись настоящего файла Excel (.xlsx) без библиотек. Общий для всех работ.
   EXCEL.book(имя листа, строки) → Promise<Blob>. Строка: {k: вид, c: [ячейки]}; ячейка: текст или [число, знаков после запятой].
   Виды: title, sub, head, group, row, sum (жирная строка итога), note, gap. Колонки: наименование, единица, количество. */
{
const esc=s=>String(s).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\ufffe\uffff]/g,'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const HEAD='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n',M='http://schemas.openxmlformats.org/spreadsheetml/2006/main',R='http://schemas.openxmlformats.org/officeDocument/2006/relationships',P='http://schemas.openxmlformats.org/package/2006/';
// номера стилей: порядок <xf> ниже; числа: 0, 1, 2, 3 знака после запятой, обычные и жирные
const X={title:1,sub:2,head:3,headR:4,group:5,text:6,unit:7,textB:8,unitB:9,note:10,num:11,numB:15};
const border='<border><left/><right/><top/><bottom/><diagonal/></border><border><left style="thin"/><right style="thin"/><top style="thin"/><bottom style="thin"/><diagonal/></border>';
const xf=(font,fill,b,al,fmt=0)=>`<xf numFmtId="${fmt}" fontId="${font}" fillId="${fill}" borderId="${b}" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment ${al}/></xf>`;
const L='vertical="center" wrapText="1"',C='horizontal="center" vertical="center"',N='horizontal="right" vertical="center"',F=[1,164,2,165];
const STYLES=`${HEAD}<styleSheet xmlns="${M}"><numFmts count="2"><numFmt numFmtId="164" formatCode="0.0"/><numFmt numFmtId="165" formatCode="0.000"/></numFmts>`
 +'<fonts count="4"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="14"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font><font><i/><sz val="10"/><name val="Calibri"/></font></fonts>'
 +'<fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFFFE600"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFEDEEEA"/></patternFill></fill></fills>'
 +`<borders count="2">${border}</borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="19">`
 +[xf(0,0,0,L),xf(1,0,0,L),xf(0,0,0,L),xf(2,2,1,L),xf(2,2,1,C),xf(2,3,1,L),xf(0,0,1,L),xf(0,0,1,C),xf(2,0,1,L),xf(2,0,1,C),xf(3,0,0,L),...F.map(f=>xf(0,0,1,N,f)),...F.map(f=>xf(2,0,1,N,f))].join('')
 +'</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';
function book(name,rows){
  const W=[54,12,16],merge=[],wide={title:1,sub:1,group:1,note:1};let head=0;
  const body=rows.map(({k,c=[]},i)=>{const n=i+1,ref=j=>'ABC'[j]+n,b=k==='sum';if(k==='gap')return'';if(k==='head')head=n;
    if(wide[k]){merge.push(`A${n}:C${n}`);const ht=k==='title'?21:15,ln=Math.ceil(String(c[0]).length*(k==='title'?1.35:1)/80);
      return`<row r="${n}" ht="${ht*ln+3}" customHeight="1">${[0,1,2].map(j=>j?`<c r="${ref(j)}" s="${X[k]}"/>`:`<c r="${ref(j)}" s="${X[k]}" t="inlineStr"><is><t xml:space="preserve">${esc(c[0])}</t></is></c>`).join('')}</row>`}
    return`<row r="${n}">`+c.map((v,j)=>{if(Array.isArray(v)){const d=Math.min(3,v[1]);return`<c r="${ref(j)}" s="${(b?X.numB:X.num)+d}"><v>${+(+v[0]).toFixed(d)}</v></c>`}
      const s=k==='head'?(j?X.headR:X.head):j?(b?X.unitB:X.unit):b?X.textB:X.text;return`<c r="${ref(j)}" s="${s}" t="inlineStr"><is><t xml:space="preserve">${esc(v)}</t></is></c>`}).join('')+'</row>'}).join('');
  const sheet=`${HEAD}<worksheet xmlns="${M}"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><dimension ref="A1:C${rows.length}"/><sheetViews><sheetView showGridLines="0" workbookViewId="0"/></sheetViews><sheetFormatPr defaultRowHeight="15"/><cols>${W.map((w,i)=>`<col min="${i+1}" max="${i+1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${body}</sheetData>${merge.length?`<mergeCells count="${merge.length}">${merge.map(r=>`<mergeCell ref="${r}"/>`).join('')}</mergeCells>`:''}<pageMargins left="0.6" right="0.4" top="0.6" bottom="0.6" header="0.3" footer="0.3"/><pageSetup paperSize="9" orientation="portrait" fitToWidth="1" fitToHeight="0"/></worksheet>`;
  const sn=String(name).replace(/[\\/?*[\]:]/g,' ').slice(0,31),T='application/vnd.openxmlformats-officedocument.spreadsheetml.';
  return window.DXF.zip([
    ['[Content_Types].xml',`${HEAD}<Types xmlns="${P}content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${T}sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="${T}worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="${T}styles+xml"/></Types>`],
    ['_rels/.rels',`${HEAD}<Relationships xmlns="${P}relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ['xl/workbook.xml',`${HEAD}<workbook xmlns="${M}" xmlns:r="${R}"><sheets><sheet name="${esc(sn)}" sheetId="1" r:id="rId1"/></sheets></workbook>`],
    ['xl/_rels/workbook.xml.rels',`${HEAD}<Relationships xmlns="${P}relationships"><Relationship Id="rId1" Type="${R}/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${R}/styles" Target="styles.xml"/></Relationships>`],
    ['xl/worksheets/sheet1.xml',sheet],['xl/styles.xml',STYLES]],T+'sheet')}
window.EXCEL={book};
}
