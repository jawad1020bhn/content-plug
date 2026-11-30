import {Composition, registerRoot} from 'remotion';
import {AyahFilm} from './AyahFilm';
import {Atlas} from './Atlas';
import {Shams} from "./Shams";
import {Kursi} from './Kursi';
import shamsEdit from "../../../assets/quran/012_ash-shams_91-1-15_ali-jaber/edit.json";
import kursiEdit from "../../../assets/quran/013_al-baqarah_2-255_ali-jaber/edit.json";
import kursiEnvelope from "../../../assets/quran/013_al-baqarah_2-255_ali-jaber/envelope.json";
import edit from '../../../assets/quran/011_al-baqarah_2-22_ali-jaber/edit.json';

const durationInFrames = Math.round(edit.duration_s * 30);
const defaultProps = {beats: edit.beats};
const Root = () => (
  <>
    <Composition id="Slot013Kursi" component={Kursi} width={1080} height={1920} fps={kursiEdit.fps}
      durationInFrames={kursiEdit.frames} defaultProps={{beats:kursiEdit.beats,envelope:kursiEnvelope}} />
    <Composition id="Slot012Shams" component={Shams} width={1080} height={1920} fps={shamsEdit.fps}
      durationInFrames={shamsEdit.frames} defaultProps={{beats:shamsEdit.beats,opening:shamsEdit.opening}} />
    <Composition id="Slot011V6" component={Atlas} width={1080} height={1920} fps={30}
      durationInFrames={durationInFrames} defaultProps={defaultProps} />
    <Composition id="Slot011V5" component={AyahFilm} width={1080} height={1920} fps={30}
      durationInFrames={durationInFrames} defaultProps={defaultProps} />
  </>
);
registerRoot(Root);
