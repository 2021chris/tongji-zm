import { combineReducers } from 'redux';
import layout from './layout';
import lottery from './lottery';

const allReducers = combineReducers({
  layout: layout,
  lottery: lottery,
});

export default allReducers;