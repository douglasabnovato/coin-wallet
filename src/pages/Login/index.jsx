/* Entrada: diz o que o projeto faz, mostra um exemplo e abre a carteira. E-mail válido e senha com 6+ caracteres liberam
   a carteira da pessoa (identificação no próprio navegador, sem servidor); o exemplo abre sem digitar nada (#62) */
import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { leaveExample, openExample, saveEmail } from '../../actions';
import { DESPESAS_EXEMPLO } from '../../data/exemplo';
import { loadState } from '../../store/persist';
import { convertedBRL, numberBR, totalBRL, valueBR } from '../../utils/money';
import './index.css';

export const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const isExample = useSelector((state) => state.user.example);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const isButtonDisabled = !(isValidEmail(email) && password.length >= 6);

  /* Guarda o e-mail e abre a carteira; vindo do exemplo, as despesas de verdade voltam antes */
  const handleSubmit = (e) => {
    e.preventDefault();
    if (isExample) dispatch(leaveExample(loadState()?.wallet.expenses));
    dispatch(saveEmail(email.trim()));
    navigate('/carteira');
  };

  const handleExample = () => {
    dispatch(openExample(DESPESAS_EXEMPLO));
    navigate('/carteira');
  };

  return (
    <main className="container">
      <div className="login-intro">
        <h1 className="login-title">Coin Wallet</h1>
        <p className="login-pitch">Anote gastos em outras moedas e veja o total em reais.</p>
      </div>
      <form onSubmit={ handleSubmit }>
        <h2 className="login-subtitle">Abra a sua carteira</h2>
        <label htmlFor="login-email">E-mail</label>
        <input id="login-email" type="email" autoComplete="email" className="form-field-email" data-testid="email-input" aria-describedby="login-note" placeholder="nome@exemplo.com" value={ email } onChange={ (e) => setEmail(e.target.value) } />
        <label htmlFor="login-password">Senha</label>
        <input id="login-password" type="password" autoComplete="current-password" className="form-field-password" data-testid="password-input" aria-describedby="login-note" placeholder="Mínimo de 6 caracteres" value={ password } onChange={ (e) => setPassword(e.target.value) } />
        <p className="login-note" id="login-note">Seus dados ficam só neste navegador. A senha não é guardada nem enviada.</p>
        <button type="submit" disabled={ isButtonDisabled }>Entrar</button>
        <button type="button" className="secondary" onClick={ handleExample }>Experimentar sem e-mail</button>
      </form>
      <figure className="login-example">
        <figcaption>Exemplo com despesas inventadas</figcaption>
        <ul>
          {DESPESAS_EXEMPLO.map((expense) => (
            <li key={ expense.id }>
              <span>{expense.description}</span>
              <span className="login-example-value">{`${expense.currency} ${valueBR(expense.value)}`}</span>
              <strong>{`R$ ${numberBR(convertedBRL(expense))}`}</strong>
            </li>
          ))}
        </ul>
        <p className="login-example-total">
          <span>Total em reais</span>
          <strong>{`R$ ${numberBR(totalBRL(DESPESAS_EXEMPLO))}`}</strong>
        </p>
      </figure>
    </main>
  );
}

export default Login;
/* Fim de Login/index.js */
