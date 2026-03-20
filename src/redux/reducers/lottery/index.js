import { SET_SELECTED_LOTTERY } from '../../actions/lottery';

const initialState = {
    selectedLotteryId: 1, // 默认选中新澳门六合彩 (id: 1)
};

const lotteryReducer = (state = initialState, action) => {
    switch (action.type) {
        case SET_SELECTED_LOTTERY:
            return {
                ...state,
                selectedLotteryId: action.payload,
            };
        default:
            return state;
    }
};

export default lotteryReducer;
