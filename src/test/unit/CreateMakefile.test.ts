
import createMakefile, {
  createGCCPathOutput,
  createSingleLineStringList,
  createStringList,
} from '../../CreateMakefile';
import { suite, test } from 'mocha';

import MakeInfo from '../../types/MakeInfo';
import { parseConfigfile } from '../../configuration/stm32Config';
import { expect } from 'chai';

// TODO: add library testing in the mix. 
// TODO: add a test for adding flags.
suite('CreateMakefile', () => {
  test('check for proper line endings on string list', () => {
    const testEntries = ['hi', 'hello', 'some/filename.txt'];
    const expectedResult = 'hello \\\nhi \\\nsome/filename.txt\n';
    const result = createStringList(testEntries);
    expect(result).to.equal(expectedResult);
  });

  test('single line stringlist', () => {
    const testArray = ['hello', 'beautiful', 'world'];
    const expectedResult = 'beautiful hello world ';
    const result = createSingleLineStringList(testArray);
    expect(result).to.equal(expectedResult);

  });
  test('outputs empty string on empty array', () => {
    const result = createStringList([]);
    expect(result).to.equal('');
  });
  test('if GCC Path is not added when gcc is in path', () => {
    const makeInfo = new MakeInfo();
    makeInfo.tools.armToolchainPath = '.';
    expect(createGCCPathOutput(makeInfo)).to.equal('');
  });
  test('if custom makefileRules are added', () => {
    const makeInfo = new MakeInfo();
    const customMakefileRules = [
      {
        command: 'sayhi',
        rule: "echo sayhi"
      },
    ];
    makeInfo.customMakefileRules = customMakefileRules;
    const makefileOutput = createMakefile(makeInfo);
    expect(makefileOutput).to.contain(customMakefileRules[0].command);
    expect(makefileOutput).to.contain(customMakefileRules[0].rule);
  });

  test('formats YAML array rules as ordered tab-prefixed recipe lines', () => {
    const config = parseConfigfile(`customMakefileRules:
  - command: myRule
    dependsOn: dependency
    rule:
      - echo "AAAA"
      - echo "BBBB"
      - echo "AAAA"
`);
    const makeInfo = new MakeInfo();
    makeInfo.customMakefileRules = config.customMakefileRules;
    const makefileOutput = createMakefile(makeInfo);
    expect(makefileOutput).to.contain('myRule: dependency\n\techo "AAAA"\n\techo "BBBB"\n\techo "AAAA"');
  });

  test('keeps string rules unchanged', () => {
    const config = parseConfigfile(`customMakefileRules:
  - command: myRule
    rule: echo hello
`);
    const makeInfo = new MakeInfo();
    makeInfo.customMakefileRules = config.customMakefileRules;
    expect(createMakefile(makeInfo)).to.contain('myRule: \n\techo hello\n');
  });

});