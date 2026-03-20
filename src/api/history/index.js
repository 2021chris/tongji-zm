import { ajax } from '../ajax';
import { ReqType as reqType } from '../config';

export const getHistoryAmApi = () => {
  return ajax('/history/getHistoryAm');
};

export const getHistoryXgApi = () => {
  return ajax('/historyXg/getHistoryXg');
};

export const getHistoryKlApi = () => {
  return ajax('/historyKl/getHistoryKl');
};