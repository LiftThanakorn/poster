export const CHANNEL_LABELS = {
    wordpress: 'WordPress (Web 1)',
    wordpress_secondary: 'WordPress (Web 2)',
    facebook: 'Facebook',
};

export const CHANNEL_SHORT_LABELS = {
    wordpress: 'WP Web 1',
    wordpress_secondary: 'WP Web 2',
    facebook: 'Facebook',
};

export function getChannelLabel(channel) {
    return CHANNEL_LABELS[channel] || channel;
}

export function getChannelShortLabel(channel) {
    return CHANNEL_SHORT_LABELS[channel] || channel;
}

export function isWordPressChannel(channel) {
    return channel === 'wordpress' || channel === 'wordpress_secondary';
}
