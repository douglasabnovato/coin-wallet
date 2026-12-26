import { LEAVE_EXAMPLE, OPEN_EXAMPLE, SAVE_EMAIL } from '../actions';

const INITIAL_STATE = {
  email: '',
};

const user = (state = INITIAL_STATE, action) => {
  switch (action.type) {
  case SAVE_EMAIL:
    return {
      ...state,
      email: action.email,
    };
  case OPEN_EXAMPLE:
    return { email: '', example: true };
  case LEAVE_EXAMPLE:
    return INITIAL_STATE;
  default:
    return state;
  }
};

export default user;