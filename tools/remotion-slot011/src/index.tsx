import {Composition, registerRoot} from 'remotion';
import {AyahFilm} from './AyahFilm';
import edit from '../../../assets/quran/011_al-baqarah_2-22_ali-jaber/edit.json';

const Root = () => (
  <Composition id="Slot011V5" component={AyahFilm} width={1080} height={1920} fps={30}
    durationInFrames={Math.round(edit.duration_s * 30)} defaultProps={{beats: edit.beats}} />
);
registerRoot(Root);
