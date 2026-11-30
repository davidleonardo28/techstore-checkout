module.exports = function ({ types: t }) {
  return {
    visitor: {
      MemberExpression(path) {
        const { node } = path;

        if (
          t.isMetaProperty(node.object) &&
          t.isIdentifier(node.object.meta, { name: 'import' }) &&
          t.isIdentifier(node.object.property, { name: 'meta' }) &&
          t.isIdentifier(node.property, { name: 'env' })
        ) {
          path.replaceWith(
            t.memberExpression(
              t.identifier('process'),
              t.identifier('env'),
            ),
          );
        }
      },
    },
  };
};