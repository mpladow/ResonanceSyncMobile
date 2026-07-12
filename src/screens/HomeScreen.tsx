import { ImageBackground, StyleSheet, Text, View } from 'react-native';

import { IconButton } from '../components/IconButton';
import { colors } from '../theme/colors';

type HomeScreenProps = {
  onStartGame: () => void;
};

export function HomeScreen({ onStartGame }: HomeScreenProps) {
  return (
    <ImageBackground
      resizeMode="cover"
      source={{
        uri: 'https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=1400&q=80'
      }}
      style={styles.root}
      imageStyle={styles.image}
    >
      <View style={styles.overlay}>
        <View style={styles.brandBlock}>
          <Text style={styles.kicker}>REDLINE THEATER</Text>
          <Text style={styles.title}>Resonance Sync</Text>
        </View>
        <View style={styles.menu}>
          <IconButton icon="grid" label="New Game" tone="accent" onPress={onStartGame} />
          <IconButton icon="map-marker-radius" label="Scenario Board" onPress={onStartGame} />
          <IconButton icon="book-open-page-variant" label="Reference" onPress={onStartGame} />
        </View>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.ink
  },
  image: {
    opacity: 0.42
  },
  overlay: {
    flex: 1,
    padding: 24,
    justifyContent: 'space-between',
    backgroundColor: 'rgba(16, 17, 20, 0.48)'
  },
  brandBlock: {
    marginTop: 28,
    gap: 8
  },
  kicker: {
    color: colors.brass,
    fontSize: 13,
    fontWeight: '900'
  },
  title: {
    color: colors.text,
    fontSize: 48,
    lineHeight: 54,
    fontWeight: '900'
  },
  menu: {
    gap: 12,
    marginBottom: 24
  }
});
