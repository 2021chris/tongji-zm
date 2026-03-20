import React, { PureComponent } from 'react';
import AppRouter from './Router';
import { ToastContainer } from 'react-toastify';

export default class App extends PureComponent{

    // 关闭浏览器可能会执行
    componentWillUnmount() {
        // disconnectWebSocket();
    }

    render(){
        return(
            <>
             {/* 导入所有的路由 */}
            <AppRouter {...this.props} />
            {/* 这里需要放一个全局的Toast容器，这样方便在任意页面弹出Toast提示信息 */}
            <ToastContainer position="top-center" />
            </>
        )
    }
}
