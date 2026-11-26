const {test}=require('node:test'),assert=require('node:assert/strict');
const {validate}=require('../scripts/compiler-service.cjs');
test('Compilatore didattico: include standard, commenti e stringhe sono distinti',()=>{
 for(const [language,source]of [['c','#include <stdio.h> // ingresso\nint main(void){puts("# non è una direttiva");}'],['cpp','/* #include "privato" */\n#include <iostream>\nint main(){std::cout << 3;}']])assert.doesNotThrow(()=>validate(source,language));
});
test('Compilatore didattico: niente file host, macro, assembly o argomenti del compilatore',()=>{
 for(const source of ['#include "README.md"\nint main(){}','#include <../../README.md>\nint main(){}','#define F "README.md"\n#include F','%:include "README.md"','??=include "README.md"','int main(){asm(".incbin x");}','int main(){__asm__("x");}','_Pragma("x")\nint main(){}','#inc\\\nlude "README.md"'])assert.throws(()=>validate(source,'cpp'),source);
 assert.throws(()=>validate('x'.repeat(32769),'c'));assert.throws(()=>validate('int main(){}','../../x'));
});
