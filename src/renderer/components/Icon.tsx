import type { CSSProperties } from 'react';
import download from '../assets/coolicons/download.svg';
import activity from '../assets/coolicons/activity.svg';
import arrow from '../assets/coolicons/arrow.svg';
import box from '../assets/coolicons/box.svg';
import bell from '../assets/coolicons/bell.svg';
import cash from '../assets/coolicons/cash.svg';
import chart from '../assets/coolicons/chart.svg';
import check from '../assets/coolicons/check.svg';
import clock from '../assets/coolicons/clock.svg';
import close from '../assets/coolicons/close.svg';
import collapse from '../assets/coolicons/collapse.svg';
import edit from '../assets/coolicons/edit.svg';
import expand from '../assets/coolicons/expand.svg';
import help from '../assets/coolicons/help.svg';
import history from '../assets/coolicons/history.svg';
import key from '../assets/coolicons/key.svg';
import logout from '../assets/coolicons/logout.svg';
import plus from '../assets/coolicons/plus.svg';
import search from '../assets/coolicons/search.svg';
import settings from '../assets/coolicons/settings.svg';
import stock from '../assets/coolicons/stock.svg';
import tag from '../assets/coolicons/tag.svg';
import upload from '../assets/coolicons/upload.svg';
import users from '../assets/coolicons/users.svg';

import storefront from '../assets/coolicons/storefront.svg';
import warehouse from '../assets/coolicons/warehouse.svg';
import basket from '../assets/coolicons/basket.svg';
import briefcase from '../assets/coolicons/briefcase.svg';
import shield from '../assets/coolicons/shield.svg';
import clipboard from '../assets/coolicons/clipboard.svg';
import truck from '../assets/coolicons/truck.svg';
import wallet from '../assets/coolicons/wallet.svg';
import payments from '../assets/coolicons/payments.svg';
import location from '../assets/coolicons/location.svg';
import contact from '../assets/coolicons/contact.svg';
import modules from '../assets/coolicons/modules.svg';

const icons = {
  storefront,
  warehouse,
  basket,
  briefcase,
  shield,
  clipboard,
  truck,
  wallet,
  payments,
  location,
  contact,
  modules,

  download,
  activity,
  bell,
  arrow,
  box,
  cash,
  chart,
  check,
  clock,
  close,
  collapse,
  edit,
  expand,
  help,
  history,
  key,
  logout,
  plus,
  search,
  settings,
  stock,
  tag,
  upload,
  users,
} as const;
export function Icon({
  name,
  size = 22,
  style,
}: {
  name: keyof typeof icons;
  size?: number;
  style?: CSSProperties;
}) {
  const mask = `url("${icons[name]}")`;
  return (
    <span
      className="coolicon"
      aria-hidden="true"
      style={{ width: size, height: size, maskImage: mask, WebkitMaskImage: mask, ...style }}
    />
  );
}
