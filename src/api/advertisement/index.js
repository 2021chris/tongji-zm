import { ajax } from '../ajax';
import { ReqType as reqType } from '../config';

export const getAdvertBySeatApi = ({ seat }) => {
  return ajax('/advertisement/getAdvertBySeat', {
    seat: seat, type: 2
  });
};