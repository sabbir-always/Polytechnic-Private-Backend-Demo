export const createPagination = (page, limit, count) => {
    return {
        per_page: limit,
        current_page: page,
        total_data: count,
        total_page: Math.ceil(count / limit),
        previous: page - 1 > 0 ? page - 1 : null,
        next: page + 1 <= Math.ceil(count / limit) ? page + 1 : null
    };
};