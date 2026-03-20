import { createStore, applyMiddleware, compose } from "redux"
import createDebounce from "redux-debounced"
import {thunk} from "redux-thunk"
import allReducers from "./reducers/allReducers"

const middlewares = [thunk, createDebounce()]

const composeEnhancers = window.__REDUX_DEVTOOLS_EXTENSION_COMPOSE__ || compose
const store = createStore(
  allReducers,
  {},
  composeEnhancers(applyMiddleware(...middlewares))
)

export { store }