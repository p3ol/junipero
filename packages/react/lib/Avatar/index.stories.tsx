import * as Avatar from '.';

export default { title: 'react/Avatar' };

const portrait = 'data:image/svg+xml,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">' +
  '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
  '<stop offset="0" stop-color="#8f1aff"/>' +
  '<stop offset="1" stop-color="#00b4e0"/></linearGradient></defs>' +
  '<rect width="64" height="64" fill="url(#g)"/>' +
  '<circle cx="32" cy="26" r="12" fill="#fff" fill-opacity=".85"/>' +
  '<ellipse cx="32" cy="60" rx="22" ry="16" fill="#fff" fill-opacity=".85"/>' +
  '</svg>'
);

const people = [
  { name: 'Ada Lovelace', initials: 'AL', src: portrait },
  { name: 'Grace Hopper', initials: 'GH' },
  { name: 'Alan Turing', initials: 'AT' },
  { name: 'Katherine Johnson', initials: 'KJ' },
];

export const Basic = () => (
  <div className="flex items-center gap-4">
    <Avatar.Root>
      <Avatar.Image src={portrait} alt="Ada Lovelace" />
      <Avatar.Fallback>AL</Avatar.Fallback>
    </Avatar.Root>
    <Avatar.Root>
      <Avatar.Fallback>GH</Avatar.Fallback>
    </Avatar.Root>
  </div>
);

export const BrokenImage = () => (
  <Avatar.Root>
    <Avatar.Image src="/missing.png" alt="Grace Hopper" />
    <Avatar.Fallback>GH</Avatar.Fallback>
  </Avatar.Root>
);

export const Sizes = () => (
  <div className="flex items-end gap-4">
    { (['1', '2', '3', '4'] as const).map(size => (
      <div key={size} className="flex flex-col items-center gap-3">
        <Avatar.Root size={size}>
          <Avatar.Image src={portrait} alt="Ada Lovelace" />
          <Avatar.Fallback>AL</Avatar.Fallback>
        </Avatar.Root>
        <Avatar.Root size={size}>
          <Avatar.Fallback>GH</Avatar.Fallback>
        </Avatar.Root>
      </div>
    )) }
  </div>
);

export const Group = () => (
  <div className="flex -space-x-2">
    { people.map(person => (
      <Avatar.Root key={person.name} className="ring-2 ring-background">
        { person.src && <Avatar.Image src={person.src} alt={person.name} /> }
        <Avatar.Fallback>{ person.initials }</Avatar.Fallback>
      </Avatar.Root>
    )) }
  </div>
);

export const LightTheme = () => (
  <div className="light flex gap-4 rounded-lg bg-background p-6">
    <Avatar.Root>
      <Avatar.Image src={portrait} alt="Ada Lovelace" />
      <Avatar.Fallback>AL</Avatar.Fallback>
    </Avatar.Root>
    <Avatar.Root>
      <Avatar.Fallback>GH</Avatar.Fallback>
    </Avatar.Root>
  </div>
);
