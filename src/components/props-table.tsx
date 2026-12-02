import type { BlockProp } from "@/lib/types";

export default function PropsTable({ props }: { props: BlockProp[] }) {
  if (!props.length) {
    return <p className="prose">这个条目没有对外参数，交互逻辑全部内置。</p>;
  }

  return (
    <div className="props-wrap">
      <table className="props-table">
        <thead>
          <tr>
            <th scope="col">参数</th>
            <th scope="col">类型</th>
            <th scope="col">默认</th>
            <th scope="col">说明</th>
          </tr>
        </thead>
        <tbody>
          {props.map((prop) => (
            <tr key={prop.name}>
              <td>{prop.name}</td>
              <td>
                <code>{prop.type}</code>
              </td>
              <td>
                <code>{prop.defaultValue}</code>
              </td>
              <td>{prop.description}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
