import { createPiece } from '@activepieces/pieces-framework';
import { serviceNowAuth } from './lib/common';
import { createRecord } from './lib/actions/create-record';
import { updateRecord } from './lib/actions/update-record';
import { findRecord } from './lib/actions/find-record';
import { attachFile } from './lib/actions/attach-file';
import { newRecord } from './lib/triggers/new-record';
import { updatedRecord } from './lib/triggers/updated-record';

export const servicenow = createPiece({
  displayName: 'ServiceNow',
  auth: serviceNowAuth,
  minimumSupportedRelease: '0.0.3',
  logoUrl: 'https://cdn.activepieces.com/pieces/servicenow.png',
  authors: ['Aris'],
  actions: [
    createRecord,
    updateRecord,
    findRecord,
    attachFile,
  ],
  triggers: [
    newRecord,
    updatedRecord,
  ],
});
