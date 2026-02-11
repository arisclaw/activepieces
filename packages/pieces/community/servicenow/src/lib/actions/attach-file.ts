import { createAction, Property } from '@activepieces/pieces-framework';
import { serviceNowAuth } from '../../common';
import axios from 'axios';

export const attachFile = createAction({
  name: 'attach_file',
  displayName: 'Attach File to Record',
  description: 'Uploads a file to a ServiceNow record',
  props: {
    auth: serviceNowAuth,
    tableName: Property.ShortText({
      displayName: 'Table Name',
      description: 'The name of the table (e.g. incident)',
      required: true,
    }),
    sysId: Property.ShortText({
      displayName: 'Sys ID',
      description: 'The unique sys_id of the record',
      required: true,
    }),
    file: Property.File({
      displayName: 'File',
      description: 'The file to upload',
      required: true,
    }),
  },
  async run(context) {
    const { instance_url, username, password } = context.propsValue.auth;
    const { tableName, sysId, file } = context.propsValue;

    const response = await axios.post(
      `${instance_url}/api/now/attachment/file`,
      file.data,
      {
        params: {
          table_name: tableName,
          table_sys_id: sysId,
          file_name: file.filename,
        },
        auth: {
          username,
          password,
        },
        headers: {
          'Content-Type': file.mimeType || 'application/octet-stream',
          Accept: 'application/json',
        },
      }
    );

    return response.data.result;
  },
});
