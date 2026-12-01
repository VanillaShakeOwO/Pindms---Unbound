import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { metro, storage } from '@unbound-app/api';

type Collection = { id: string; name: string; color: string; dmIds: string[] };

const bucket = storage.getBucket();
const DEFAULT_COLOR = '#5865F2';
const PALETTE = ['#5865F2', '#57F287', '#FEE75C', '#EB459E', '#ED4245', '#3BA55C', '#1ABC9C', '#9B59B6'];

function makeId() {
  return `dm-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function loadCollections(): Collection[] {
  const value = bucket.get('collections', []);
  return Array.isArray(value) ? value as Collection[] : [];
}

const styles = {
  page: { padding: 16, gap: 12 },
  title: { color: '#F2F3F5', fontSize: 20, fontWeight: '700' as const },
  muted: { color: '#B5BAC1', fontSize: 13 },
  card: { backgroundColor: '#2B2D31', borderRadius: 12, padding: 12, gap: 10 },
  field: { backgroundColor: '#1E1F22', borderRadius: 8, color: '#F2F3F5', paddingHorizontal: 12, paddingVertical: 10, minHeight: 42 },
  row: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: 8, flexWrap: 'wrap' as const },
  button: { backgroundColor: '#5865F2', paddingHorizontal: 12, paddingVertical: 10, borderRadius: 8 },
  danger: { backgroundColor: '#DA373C', paddingHorizontal: 12, paddingVertical: 10, borderRadius: 8 },
  buttonText: { color: '#FFFFFF', fontWeight: '600' as const },
  dm: { backgroundColor: '#1E1F22', borderRadius: 8, padding: 9, gap: 6 },
};

function Action({ label, onPress, danger = false }: { label: string; onPress: () => void; danger?: boolean }) {
  return (
    <Pressable onPress={onPress} style={danger ? styles.danger : styles.button}>
      <Text style={styles.buttonText}>{label}</Text>
    </Pressable>
  );
}

export function SettingsPanel() {
  const [collections, setCollections] = useState<Collection[]>(loadCollections);
  const [name, setName] = useState('');
  const [selected, setSelected] = useState('');
  const [channelId, setChannelId] = useState('');
  const [rename, setRename] = useState('');

  const active = useMemo(
    () => collections.find(item => item.id === selected) ?? collections[0],
    [collections, selected]
  );

  function save(next: Collection[]) {
    setCollections(next);
    bucket.set('collections', next);
  }

  function create() {
    const clean = name.trim();
    if (!clean) return;
    const item = { id: makeId(), name: clean, color: DEFAULT_COLOR, dmIds: [] };
    save([...collections, item]);
    setSelected(item.id);
    setName('');
  }

  function updateActive(patch: Partial<Collection>) {
    if (!active) return;
    save(collections.map(item => item.id === active.id ? { ...item, ...patch } : item));
  }

  function addDM() {
    const id = channelId.trim();
    if (!active || !/^\d{15,22}$/.test(id) || active.dmIds.includes(id)) return;
    updateActive({ dmIds: [...active.dmIds, id] });
    setChannelId('');
  }

  function openDM(id: string) {
    try {
      const linking = (metro.api as any).Linking;
      linking?.openURL?.(`discord://discord.com/channels/@me/${id}`);
    } catch (error) {
      logger.warn('Could not open DM link', error);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <Text style={styles.title}>DM Collections</Text>
      <Text style={styles.muted}>
        Create color-coded groups and keep track of DM channel IDs. This experimental first release stores data locally.
      </Text>

      <View style={styles.card}>
        <Text style={styles.title}>New collection</Text>
        <TextInput value={name} onChangeText={setName} placeholder="Collection name"
          placeholderTextColor="#949BA4" style={styles.field} />
        <Action label="Create collection" onPress={create} />
      </View>

      <View style={styles.card}>
        <Text style={styles.title}>Your collections ({collections.length})</Text>
        {collections.length === 0
          ? <Text style={styles.muted}>No collections yet. Create your first one above.</Text>
          : collections.map(item => (
            <Pressable key={item.id} onPress={() => { setSelected(item.id); setRename(item.name); }}
              style={[styles.row, { backgroundColor: selected === item.id ? '#404249' : '#1E1F22', borderRadius: 8, padding: 10 }]}>
              <View style={{ width: 10, height: 28, borderRadius: 5, backgroundColor: item.color }} />
              <Text style={{ color: '#F2F3F5', fontWeight: '600', flex: 1 }}>{item.name}</Text>
              <Text style={styles.muted}>{item.dmIds.length} DMs</Text>
            </Pressable>
          ))}
      </View>

      {active ? (
        <View style={styles.card}>
          <Text style={styles.title}>Manage: {active.name}</Text>
          <TextInput value={rename} onChangeText={setRename} placeholder="Rename collection"
            placeholderTextColor="#949BA4" style={styles.field} />
          <Action label="Save name" onPress={() => updateActive({ name: rename.trim() || active.name })} />
          <Text style={styles.muted}>Collection color</Text>
          <View style={styles.row}>
            {PALETTE.map(color => (
              <Pressable key={color} onPress={() => updateActive({ color })}
                style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: color,
                  borderWidth: active.color === color ? 3 : 0, borderColor: '#FFFFFF' }} />
            ))}
          </View>
          <TextInput value={channelId} onChangeText={setChannelId} keyboardType="number-pad"
            placeholder="DM channel ID" placeholderTextColor="#949BA4" style={styles.field} />
          <Action label="Add DM channel" onPress={addDM} />
          <Text style={styles.muted}>Copy a DM channel ID with Discord Developer Mode enabled.</Text>
          {active.dmIds.map(id => (
            <View key={id} style={[styles.dm, styles.row]}>
              <Text style={{ color: '#F2F3F5', flex: 1 }}>{id}</Text>
              <Action label="Open" onPress={() => openDM(id)} />
              <Action label="Remove" danger onPress={() =>
                updateActive({ dmIds: active.dmIds.filter(value => value !== id) })} />
            </View>
          ))}
          <Action label="Delete collection" danger onPress={() => {
            const next = collections.filter(item => item.id !== active.id);
            save(next);
            setSelected(next[0]?.id ?? '');
            setRename(next[0]?.name ?? '');
          }} />
        </View>
      ) : null}

      <Text style={styles.muted}>Version 0.1.0 · Experimental Unbound plugin</Text>
    </ScrollView>
  );
}

export function start() {
  logger.log('DM Collections loaded', loadCollections().length);
}

export function stop() {
  logger.log('DM Collections stopped');
}
