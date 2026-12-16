/** @jest-environment node */

// ui-default#89: the upload App-Domain must follow the browser host (tenant), not the build DOMAIN.
jest.mock('react-native', () => ({Platform: {OS: 'web'}}), {virtual: true});
jest.mock('expo-document-picker', () => ({getDocumentAsync: jest.fn()}), {virtual: true});
jest.mock('@env', () => ({
  env: {
    API_ENTRYPOINT: 'https://api.controleonline.com/',
    DOMAIN: 'https://app.controleonline.com',
  },
}), {virtual: true});

const createStorage = values => ({
  getItem: key => (key in values ? values[key] : null),
  setItem: (key, value) => { values[key] = String(value); },
  removeItem: key => { delete values[key]; },
});

describe('uploadFileToApi App-Domain header', () => {
  const originalFetch = global.fetch;
  const originalFormData = global.FormData;

  beforeEach(() => {
    global.localStorage = createStorage({session: JSON.stringify({token: 'tok-123'})});
    global.location = {host: 'erp.jaguncos.com.br'};
    global.FormData = class {
      constructor() { this.entries = []; }
      append(key, value) { this.entries.push([key, value]); }
    };
    global.fetch = jest.fn(async () => ({
      ok: true,
      json: async () => ({'@id': '/files/1', id: 1}),
    }));
  });

  afterEach(() => {
    global.fetch = originalFetch;
    global.FormData = originalFormData;
    delete global.location;
    delete global.localStorage;
  });

  it('uses location.host when the configured DOMAIN differs', async () => {
    const {uploadFileToApi} = require('../../../../react/components/upload/fileUpload');

    await uploadFileToApi({file: {name: 'cert.pfx'}, context: 'company_certificate', peopleId: '/people/7'});

    expect(global.fetch).toHaveBeenCalledTimes(1);
    const [url, options] = global.fetch.mock.calls[0];
    expect(url).toBe('https://api.controleonline.com/files/upload');
    expect(options.headers['App-Domain']).toBe('erp.jaguncos.com.br');
    expect(options.headers['API-TOKEN']).toBe('tok-123');
  });

  it('falls back to the configured DOMAIN host without a browser location', async () => {
    delete global.location;
    const {uploadFileToApi} = require('../../../../react/components/upload/fileUpload');

    await uploadFileToApi({file: {name: 'cert.pfx'}});

    const [, options] = global.fetch.mock.calls[0];
    expect(options.headers['App-Domain']).toBe('app.controleonline.com');
  });
});
