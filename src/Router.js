import React, { Suspense, lazy } from "react";
import { Router, Switch, Route } from "react-router-dom";
import { history } from "./history";
import { connect } from "react-redux";
import DefaultLayout from "./layout/DefaultLayout";
import Spinner from "./components/Spinner";

// 错误显示页面
const error404 = lazy(() => import("./pages/error/404"));
const error500 = lazy(() => import("./pages/error/500"));

// 业务页面
const Calculator = lazy(() => import("./pages/calculator"));
const Memo = lazy(() => import("./pages/memo"));
const Attribute = lazy(() => import("./pages/attribute"));
const LotteryInfo = lazy(() => import("./pages/lottery-info"));
const Helper = lazy(() => import("./pages/helper"));
const Home = lazy(() => import("./pages/home"));
const MultiCalc = lazy(() => import("./pages/multicalc"));


//使用布局方式跳转路由
const RouteConfig = ({ component: Component, ...rest }) => (
  <Route
    {...rest}
    render={(props) => {
      return (
        <DefaultLayout>
          <Suspense fallback={<Spinner />}>
            <Component {...props} />
          </Suspense>
        </DefaultLayout>
      );
    }}
  />
);

const mapStateToProps = (state) => ({});
const AppRoute = connect(mapStateToProps)(RouteConfig);

//在这里注册所有的路由
export default class AppRouter extends React.Component {
  render() {
    return (
      <Router history={history}>
        <Switch>
          <AppRoute exact path="/" component={Home} />
          <AppRoute exact path="/index" component={Home} />
          <AppRoute path="/calculator" component={Calculator} />
          <AppRoute path="/memo" component={Memo} />
          <AppRoute path="/attribute" component={Attribute} />
          <AppRoute path="/lottery-info" component={LotteryInfo} />
          <AppRoute path="/helper" component={Helper} />
          <AppRoute path="/multi-calc" component={MultiCalc} />
         
          {/* 错误显示页面 */}
          <AppRoute path="/error/404" component={error404} />
          <AppRoute path="/error/500" component={error500} />

          {/* 默认404 */}
          <AppRoute path="*" component={error404} />
        </Switch>
      </Router>
    );
  }
}
