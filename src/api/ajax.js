/*
 * 能发送异步ajax请求的函数模块
 * 封装axios库
 * 函数的返回值是promise对象
 *
 * 1、优化：统一处理请求异常。
 *       在外层包一个Promise对象
 *       请求出错不用reject，使用错误提示。
 *
 * 注意: 后台接口异常、网络异常都在axios的请求返回中处理了，调用方无需处理异常和失败情况
 *
 * */
import { BaseUrl, ReqType } from './config';
import axios from 'axios';
import { toast } from 'react-toastify';

export function ajax(url, data = {}, type = ReqType.GET) {
    // 填充完整url
    url = BaseUrl + url;
    //自动添加token参数
    let headers = { };
  
    return new Promise((resolve, reject) => {
      // 1、执行ajax请求
      let promise =
        ReqType.GET === type
          ? axios.get(url, { headers: headers, params: data })
          : axios.post(url, data, { headers });

      // 2、成功就resolve
      // 3、 失败，不调用reject（如果调用，那么外面就会执行catch中的错误处理），显示异常信息。
      promise
        .then((response) => {
          let data = response.data;
          // console.log('ajax response', response);
          if (parseInt(data.status) !== 0) {
            //接口返回了错误信息，处理不成功的情况都在这里处理了
            throw new Error(data.msg);
          }
          //这里直接返回data数据
          return resolve(data.data);
        })
        .catch((err) => {
          //获取请求错误码
          let status = err?.response?.status || 0;
          // console.log('ajax err', status, err, history.location.pathname);
          //判断如果是，没有访问权限，并且不在登录页面，自动跳转到登录页面
          if (status === 401) {
            console.log('err.message:401 Unauthorized access');
          } else {
            if (err.message && err.message.length > 1) {
              // toast.error(err.message);
              console.log('err.message', err.message);
            }
          }
        });
    });
  }
  