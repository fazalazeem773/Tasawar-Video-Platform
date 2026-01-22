import { getInitials } from '../../utils/helpers';

const Avatar = ({ src, name, size = 'medium', className = '' }) => {
  const sizeClasses = {
    xs: 'w-6 h-6 text-[10px]',
    small: 'w-8 h-8 text-xs',
    medium: 'w-10 h-10 text-sm',
    large: 'w-16 h-16 text-lg',
    xlarge: 'w-24 h-24 text-2xl',
    '2xl': 'w-32 h-32 text-3xl'
  };

  const ringClasses = {
    xs: 'ring-1',
    small: 'ring-2',
    medium: 'ring-2',
    large: 'ring-2',
    xlarge: 'ring-3',
    '2xl': 'ring-4'
  };

  if (src) {
    return (
      <img
        src={src}
        alt={name || 'Avatar'}
        className={`${sizeClasses[size]} rounded-full object-cover
                  ${ringClasses[size]} ring-dark-300
                  transition-transform duration-200 ${className}`}
        loading="lazy"
      />
    );
  }

  return (
    <div
      className={`${sizeClasses[size]} rounded-full
                bg-gradient-to-br from-primary-500 to-primary-700
                flex items-center justify-center font-semibold text-white
                ${ringClasses[size]} ring-dark-300
                shadow-glow transition-all duration-200 ${className}`}
    >
      {getInitials(name)}
    </div>
  );
};

export default Avatar;
