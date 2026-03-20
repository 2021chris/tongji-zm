import {
  UPDATE_DISPLAY_FOOTER,
  UPDATE_DISPLAY_HEADER,
} from '../../action-types';


//是否显示Footer
export const updateFooterDispaly = (displayFooter) => {
  return (dispatch) => {
    dispatch({
      type: UPDATE_DISPLAY_FOOTER,
      payload: displayFooter,
    });
  };
};

//是否显示Header
export const updateHeaderDispaly = (displayHeader) => {
  return (dispatch) => {
    dispatch({
      type: UPDATE_DISPLAY_HEADER,
      payload: displayHeader,
    });
  };
};

