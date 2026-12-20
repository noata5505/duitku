export function formatIDR(value: number): string {
  const sign = value < 0 ? '-' : '';
  const absolute = Math.abs(value).toLocaleString('id-ID');
  return `${sign}Rp ${absolute}`;
}
