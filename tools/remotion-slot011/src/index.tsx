import {Composition, registerRoot} from 'remotion';
import {AyahFilm} from './AyahFilm';
import {Atlas} from './Atlas';
import edit from '../../../assets/quran/011_al-baqarah_2-22_ali-jaber/edit.json';

const durationInFrames = Math.round(edit.duration_s * 30);
const defaultProps = {beats: edit.beats};
const Root = () => (
  <>
    <Composition id="Slot011V6" component={Atlas} width={1080} height={1920} fps={30}
      durationInFrames={durationInFrames} defaultProps={defaultProps} />
    <Composition id="Slot011V5" component={AyahFilm} width={1080} height={1920} fps={30}
      durationInFrames={durationInFrames} defaultProps={defaultProps} />
  </>
);
registerRoot(Root);
