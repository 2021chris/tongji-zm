// 定义Action Types
export const SET_SELECTED_LOTTERY = 'SET_SELECTED_LOTTERY';

// 定义Action Creators
export const setSelectedLottery = (lotteryId) => ({
    type: SET_SELECTED_LOTTERY,
    payload: lotteryId
});
