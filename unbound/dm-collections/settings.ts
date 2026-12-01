
import { defineSettings, setting } from '@unbound-app/settings/schema';

export default defineSettings(
  {
    defaultColor: setting.string({
      default: '#5865F2',
      title: 'DEFAULT_COLLECTION_COLOR',
      subtitle: 'DEFAULT_COLLECTION_COLOR_SUBTITLE',
      displayAs: 'color',
    }),
    showChannelIds: setting.boolean({
      default: true,
      title: 'SHOW_CHANNEL_IDS',
      subtitle: 'SHOW_CHANNEL_IDS_SUBTITLE',
    }),
  },
  { title: 'DM_COLLECTIONS_SETTINGS' },
);
