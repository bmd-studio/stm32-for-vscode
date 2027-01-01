import * as Sinon from 'sinon';
import * as cubeMakefile from '../../../getInfo/getCubeMakefileInfo';
import * as files from '../../../getInfo/getFiles';
import * as openOCDConfig from '../../../configuration/openOCDConfig';
import * as stm32Config from '../../../configuration/stm32Config';
import { Uri, workspace } from 'vscode';
import { afterEach, suite, test } from 'mocha';
import { expect } from 'chai';
import { getInfo } from '../../../getInfo';
import MakeInfo from '../../../types/MakeInfo';

suite('Get project info exclusions', () => {
  afterEach(() => {
    Sinon.restore();
  });

  async function getInfoWithExcludes(excludes: string): Promise<MakeInfo> {
    Sinon.replaceGetter(workspace, 'workspaceFolders', () => [{
      uri: Uri.file('.'),
      name: 'test workspace',
      index: 0,
    }]);
    const config = stm32Config.parseConfigfile(`excludes: ${excludes}\nincludeDirectories: [Inc, Excluded]`);
    Sinon.stub(cubeMakefile, 'getMakefileInWorkspace').resolves('');
    Sinon.stub(cubeMakefile, 'default').returns(new MakeInfo());
    Sinon.stub(stm32Config, 'readOrCreateConfigFile').resolves(config);
    Sinon.stub(openOCDConfig, 'readOrCreateConfigFile').resolves();
    Sinon.stub(files, 'getSourceFiles').resolves(['Src/main.c', 'Src/startup.s', 'Excluded/other.c']);
    Sinon.stub(files, 'getHeaderFiles').resolves(['Headers/main.h', 'Excluded/other.h']);
    return getInfo('.');
  }

  test('empty excludes preserve sources, headers and include directories', async () => {
    const info = await getInfoWithExcludes('[]');
    expect(info.cSources).to.deep.equal(['Excluded/other.c', 'Src/main.c']);
    expect(info.asmSources).to.deep.equal(['Src/startup.s']);
    expect(info.cIncludes).to.deep.equal(['Excluded', 'Headers', 'Inc']);
  });

  test('nonempty excludes still filter sources, headers and include directories', async () => {
    const info = await getInfoWithExcludes('[Excluded, Excluded/**]');
    expect(info.cSources).to.deep.equal(['Src/main.c']);
    expect(info.asmSources).to.deep.equal(['Src/startup.s']);
    expect(info.cIncludes).to.deep.equal(['Headers', 'Inc']);
  });
});
