/* Cabeçalho da carteira: e-mail, total convertido em BRL e sair */
import React from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { numberBR, totalBRL } from '../../utils/money';
import './index.css';

function Header() {
  const email = useSelector((state) => state.user.email);
  const isExample = useSelector((state) => state.user.example);
  const expenses = useSelector((state) => state.wallet.expenses);

  return (
    <header className="wallet-header">
      <div className="header-logo-container">
        <h1>Coin Wallet</h1>
      </div>
      <div className="header-info-container">
        <span data-testid="email-field">{isExample ? 'Carteira de exemplo' : `Email: ${email || 'não informado'}`}</span>
        <div className="expenses-container" aria-live="polite">
          <span>Despesa Total: R$ </span>
          <span data-testid="total-field">{numberBR(totalBRL(expenses))}</span>
          <span data-testid="header-currency-field"> BRL</span>
        </div>
        <Link to="/" className="header-exit">Sair</Link>
      </div>
    </header>
  );
}

export default Header;
/* Fim de Header/index.js */
