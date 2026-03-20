/**
 * 已经在 src/setupProxy.js中配置了代理，
 * 这里通过BaseUrl配置使用哪个代理
 * api
 * @type {string}
 */
export const BaseUrl = "https://www.palshort.net/front";
// export const socketUrl = process.env.REACT_APP_SOCKET_API_ADR;
export const ReqType = { GET: 'GET', POST: 'POST',PUT:'PUT' };
