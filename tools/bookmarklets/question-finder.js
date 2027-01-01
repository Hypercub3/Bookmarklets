const ui=study('question-finder','Question Finder');
const questions=[];
for (const block of readBlocks(ui.rootElement)) {
  for (const s of sentences(block)) {
    if (/[?？؟][!！?？؟]*[\s"'’”»)\]}]*$/u.test(s.text)) questions.push(s);
  }
}
ui.filtered(questions,(list,s)=>button(list,s.text,()=>selectPassage(ui,s)),s=>s.text,'No questions ending in a question mark found.');
