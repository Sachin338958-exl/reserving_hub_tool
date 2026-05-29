import { useEffect } from 'react';

interface IInput {
  test: string
}

const Input = ({ test }: IInput) => {

  useEffect(() => {
    console.log(`Input mounted`)
  }, [])

  return (
    <div className="Input-component">
      Test content
    </div>
  )
}

export default Input;
