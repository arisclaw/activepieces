import { createTrigger, TriggerStrategy, Property } from '@activepieces/pieces-framework';
import { serviceNowAuth } from '../../common';
import axios from 'axios';

export const newRecord = createTrigger({
  name: 'new_record',
  displayName: 'New Record',
  description: 'Triggers when a new record is created',
  props: {
    auth: serviceNowAuth,
    tableName: Property.ShortText({
      displayName: 'Table Name',
      description: 'The name of the table (e.g. incident)',
      required: true,
    }),
  },
  type: TriggerStrategy.POLLING,
  async onEnable(context) {
    // Initialize state or setup polling
    const { instance_url, username, password } = context.propsValue.auth;
    const { tableName } = context.propsValue;
    
    // Fetch latest record to set baseline timestamp
    const response = await axios.get(
      `${instance_url}/api/now/table/${tableName}`,
      {
        params: {
          sysparm_limit: 1,
          sysparm_query: 'ORDERBYDESCsys_created_on',
        },
        auth: {
          username,
          password,
        },
      }
    );
    
    const records = response.data.result || [];
    if (records.length > 0) {
       await context.store.put('lastFetchTime', records[0].sys_created_on);
    }
  },
  async onDisable(context) {
    return;
  },
  async run(context) {
    const { instance_url, username, password } = context.propsValue.auth;
    const { tableName } = context.propsValue;
    const lastFetchTime = (await context.store.get<string>('lastFetchTime')) ?? '1970-01-01 00:00:00';

    const response = await axios.get(
      `${instance_url}/api/now/table/${tableName}`,
      {
        params: {
          sysparm_query: `sys_created_on>${lastFetchTime}^ORDERBYsys_created_on`,
          sysparm_limit: 10,
        },
        auth: {
          username,
          password,
        },
      }
    );

    const records = response.data.result || [];
    if (records.length > 0) {
      const newLastFetchTime = records[records.length - 1].sys_created_on;
      await context.store.put('lastFetchTime', newLastFetchTime);
    }

    return records.map((record: any) => record);
  },
  async test(context) {
    const { instance_url, username, password } = context.propsValue.auth;
    const { tableName } = context.propsValue;

    const response = await axios.get(
      `${instance_url}/api/now/table/${tableName}`,
      {
        params: {
          sysparm_limit: 5,
          sysparm_query: 'ORDERBYDESCsys_created_on',
        },
        auth: {
          username,
          password,
        },
      }
    );

    return response.data.result || [];
  },
  sampleData: {},
});
